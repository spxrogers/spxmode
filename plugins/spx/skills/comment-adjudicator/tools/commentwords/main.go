// Command commentwords counts the comment lines and words in Go files, so a
// comment pass can report its size before and after.
//
// Usage: commentwords <file.go>...
//
// One line per file, "<path>: lines=<n> words=<n>", then "TOTAL: lines=<n>
// words=<n>" when more than one file is given. Comments a tool reads are not
// counted: //go: and //line directives, /*line*/, //export, // +build,
// //nolint, the "Code generated ... DO NOT EDIT." header, and the C preamble
// above import "C". Other suppressions (//lint:ignore, // #nosec and the like)
// are counted. Lines are the distinct source lines a counted comment covers, so
// a /* */ comment counts every line it spans; words are the whitespace-separated
// fields of the text without its comment markers, and a lone "*" that starts a
// line of a starred block comment is not a word.
//
// Exit 0 on success. Exit 2: a usage error, an unreadable file or a parse error.
package main

import (
	"fmt"
	"go/ast"
	"go/parser"
	"go/token"
	"io"
	"os"
	"regexp"
	"strings"
)

var (
	generated = regexp.MustCompile(`^// Code generated .* DO NOT EDIT\.$`)
	nolint    = regexp.MustCompile(`^nolint(:|\s|$)`)
)

func toolRead(text string) bool {
	if generated.MatchString(text) {
		return true
	}
	if strings.HasPrefix(text, "/*line ") {
		return true
	}
	body, ok := strings.CutPrefix(text, "//")
	if !ok {
		return false
	}
	if strings.HasPrefix(strings.TrimLeft(body, " "), "+build") {
		return true
	}
	if nolint.MatchString(body) {
		return true
	}
	for _, p := range []string{"go:", "line ", "export "} {
		if strings.HasPrefix(body, p) {
			return true
		}
	}
	return false
}

type count struct{ lines, words int }

func countFile(path string) (count, error) {
	fset := token.NewFileSet()
	f, err := parser.ParseFile(fset, path, nil, parser.ParseComments)
	if err != nil {
		return count{}, err
	}
	preamble := map[*ast.CommentGroup]bool{}
	for _, imp := range f.Imports {
		if imp.Path.Value == `"C"` {
			if imp.Doc != nil {
				preamble[imp.Doc] = true
			}
			for _, d := range f.Decls {
				if g, ok := d.(*ast.GenDecl); ok && g.Tok == token.IMPORT && g.Doc != nil {
					for _, s := range g.Specs {
						if s == imp {
							preamble[g.Doc] = true
						}
					}
				}
			}
		}
	}
	var c count
	lines := map[int]bool{}
	for _, g := range f.Comments {
		if preamble[g] {
			continue
		}
		for _, cm := range g.List {
			if toolRead(cm.Text) {
				continue
			}
			text := cm.Text
			if strings.HasPrefix(text, "//") {
				text = text[2:]
			} else {
				text = strings.TrimSuffix(strings.TrimPrefix(text, "/*"), "*/")
			}
			for l := fset.Position(cm.Pos()).Line; l <= fset.Position(cm.End()).Line; l++ {
				lines[l] = true
			}
			for _, w := range strings.Fields(text) {
				if w != "*" {
					c.words++
				}
			}
		}
	}
	c.lines = len(lines)
	return c, nil
}

func run(args []string, stdout, stderr io.Writer) int {
	if len(args) == 0 {
		fmt.Fprintln(stderr, "usage: commentwords <file.go>...")
		return 2
	}
	var total count
	for _, path := range args {
		c, err := countFile(path)
		if err != nil {
			fmt.Fprintln(stderr, err)
			return 2
		}
		fmt.Fprintf(stdout, "%s: lines=%d words=%d\n", path, c.lines, c.words)
		total.lines += c.lines
		total.words += c.words
	}
	if len(args) > 1 {
		fmt.Fprintf(stdout, "TOTAL: lines=%d words=%d\n", total.lines, total.words)
	}
	return 0
}

func main() {
	os.Exit(run(os.Args[1:], os.Stdout, os.Stderr))
}
