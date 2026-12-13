// Command astsame proves that nothing changed between two versions of a Go
// file except comments and string literals, and lists the strings.
//
// Usage: astsame [-strings] <old.go> <new.go>
//
// The files are compared as syntax trees with comments dropped and every
// string literal blanked, except two kinds of string that are code: import
// paths and struct tags. Comments the toolchain acts on are compared as text
// (//go: lines, // +build, //line and /*line*/, //export, and the C preamble above
// import "C"). A changed rune or number literal is a difference.
//
// Exit 0 and no output: nothing but comments and string literals changed.
// Exit 1 and "DIFFERS <new.go>": something else did. Exit 2: a usage error,
// an unreadable file or a parse error.
//
// With -strings, when the files are otherwise the same, one line is printed
// per string literal whose value changed, "STRING <new.go>:<line>: <old> ->
// <new>", and the exit stays 0. The tool cannot tell a failure message from a
// comparison operand or a case label: the caller checks each listed string.
package main

import (
	"bytes"
	"flag"
	"fmt"
	"go/ast"
	"go/parser"
	"go/printer"
	"go/token"
	"io"
	"os"
	"strings"
)

type strLit struct {
	value string
	line  int
}

type parsed struct {
	norm       string
	directives []string
	preamble   string
	strs       []strLit
}

var directivePrefixes = []string{"go:", "line ", "export "}

func isDirective(text string) bool {
	body := strings.TrimPrefix(text, "//")
	if strings.HasPrefix(strings.TrimLeft(body, " "), "+build") {
		return true
	}
	for _, p := range directivePrefixes {
		if strings.HasPrefix(body, p) {
			return true
		}
	}
	return false
}

func commentText(g *ast.CommentGroup) string {
	if g == nil {
		return ""
	}
	var parts []string
	for _, c := range g.List {
		parts = append(parts, c.Text)
	}
	return strings.Join(parts, "\n")
}

func parse(path string, src []byte) (*parsed, error) {
	// Mode 0 drops comments, so the printed tree never sees them.
	fset := token.NewFileSet()
	f, err := parser.ParseFile(fset, path, src, 0)
	if err != nil {
		return nil, err
	}
	p := &parsed{}
	keep := map[*ast.BasicLit]bool{}
	ast.Inspect(f, func(n ast.Node) bool {
		switch n := n.(type) {
		case *ast.ImportSpec:
			keep[n.Path] = true
		case *ast.Field:
			if n.Tag != nil {
				keep[n.Tag] = true
			}
		case *ast.BasicLit:
			if n.Kind == token.STRING && !keep[n] {
				p.strs = append(p.strs, strLit{n.Value, fset.Position(n.Pos()).Line})
				n.Value = `""`
			}
		}
		return true
	})
	var buf bytes.Buffer
	// An empty file set keeps source positions, which a removed comment
	// shifts, out of the printed text.
	if err := printer.Fprint(&buf, token.NewFileSet(), f); err != nil {
		return nil, err
	}
	p.norm = buf.String()

	cf, err := parser.ParseFile(token.NewFileSet(), path, src, parser.ParseComments)
	if err != nil {
		return nil, err
	}
	for _, g := range cf.Comments {
		for _, c := range g.List {
			if (strings.HasPrefix(c.Text, "//") && isDirective(c.Text)) || strings.HasPrefix(c.Text, "/*line ") {
				p.directives = append(p.directives, c.Text)
			}
		}
	}
	for _, d := range cf.Decls {
		gd, ok := d.(*ast.GenDecl)
		if !ok || gd.Tok != token.IMPORT {
			continue
		}
		for _, s := range gd.Specs {
			is := s.(*ast.ImportSpec)
			if is.Path.Value == `"C"` {
				p.preamble += commentText(gd.Doc) + commentText(is.Doc)
			}
		}
	}
	return p, nil
}

func run(args []string, stdout, stderr io.Writer) int {
	fs := flag.NewFlagSet("astsame", flag.ContinueOnError)
	fs.SetOutput(stderr)
	list := fs.Bool("strings", false, "list string literals whose value changed")
	if err := fs.Parse(args); err != nil {
		return 2
	}
	if fs.NArg() != 2 {
		fmt.Fprintln(stderr, "usage: astsame [-strings] <old.go> <new.go>")
		return 2
	}
	var ps [2]*parsed
	for i, path := range fs.Args() {
		b, err := os.ReadFile(path)
		if err != nil {
			fmt.Fprintln(stderr, err)
			return 2
		}
		if ps[i], err = parse(path, b); err != nil {
			fmt.Fprintln(stderr, err)
			return 2
		}
	}
	o, n := ps[0], ps[1]
	newPath := fs.Arg(1)
	if o.norm != n.norm || o.preamble != n.preamble ||
		strings.Join(o.directives, "\n") != strings.Join(n.directives, "\n") {
		fmt.Fprintln(stdout, "DIFFERS", newPath)
		return 1
	}
	if *list {
		for i := range n.strs {
			if o.strs[i].value != n.strs[i].value {
				fmt.Fprintf(stdout, "STRING %s:%d: %s -> %s\n", newPath, n.strs[i].line, o.strs[i].value, n.strs[i].value)
			}
		}
	}
	return 0
}

func main() {
	os.Exit(run(os.Args[1:], os.Stdout, os.Stderr))
}
