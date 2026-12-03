// Command astsame reports whether two versions of a Go file differ only in
// comments and string literals.
//
// Usage: astsame <old.go> <new.go>
//
// Exit 0 and no output: the files are identical once comments are dropped and
// every string literal is blanked. Exit 1 and "DIFFERS <new.go>": they are not.
// Exit 2: a usage error, an unreadable file or a parse error.
package main

import (
	"bytes"
	"fmt"
	"go/ast"
	"go/parser"
	"go/printer"
	"go/token"
	"io"
	"os"
	"strings"
)

// directives returns the //go: lines of a source, which the parser drops with
// the other comments but the compiler acts on.
func directives(src []byte) []string {
	var out []string
	for _, line := range strings.Split(string(src), "\n") {
		if t := strings.TrimSpace(line); strings.HasPrefix(t, "//go:") {
			out = append(out, t)
		}
	}
	return out
}

// normalize prints the file's syntax tree with comments dropped (parser mode 0)
// and every string literal blanked. It prints against an empty file set so
// source positions, which a removed comment shifts, do not reach the output.
func normalize(path string, src []byte) (string, error) {
	fset := token.NewFileSet()
	f, err := parser.ParseFile(fset, path, src, 0)
	if err != nil {
		return "", err
	}
	ast.Inspect(f, func(n ast.Node) bool {
		if b, ok := n.(*ast.BasicLit); ok && b.Kind == token.STRING {
			b.Value = `""`
		}
		return true
	})
	var buf bytes.Buffer
	if err := printer.Fprint(&buf, token.NewFileSet(), f); err != nil {
		return "", err
	}
	return buf.String(), nil
}

func run(args []string, stdout, stderr io.Writer) int {
	if len(args) != 2 {
		fmt.Fprintln(stderr, "usage: astsame <old.go> <new.go>")
		return 2
	}
	var srcs [2][]byte
	var norms [2]string
	for i, p := range args {
		b, err := os.ReadFile(p)
		if err != nil {
			fmt.Fprintln(stderr, err)
			return 2
		}
		n, err := normalize(p, b)
		if err != nil {
			fmt.Fprintln(stderr, err)
			return 2
		}
		srcs[i], norms[i] = b, n
	}
	if strings.Join(directives(srcs[0]), "\n") != strings.Join(directives(srcs[1]), "\n") || norms[0] != norms[1] {
		fmt.Fprintln(stdout, "DIFFERS", args[1])
		return 1
	}
	return 0
}

func main() {
	os.Exit(run(os.Args[1:], os.Stdout, os.Stderr))
}
