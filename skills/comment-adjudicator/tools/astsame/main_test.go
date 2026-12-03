package main

import (
	"bytes"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func compare(t *testing.T, oldSrc, newSrc string) (int, string) {
	t.Helper()
	dir := t.TempDir()
	oldPath := filepath.Join(dir, "old.go")
	newPath := filepath.Join(dir, "new.go")
	if err := os.WriteFile(oldPath, []byte(oldSrc), 0o644); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(newPath, []byte(newSrc), 0o644); err != nil {
		t.Fatal(err)
	}
	var out, errOut bytes.Buffer
	code := run([]string{oldPath, newPath}, &out, &errOut)
	return code, out.String()
}

func TestSame_commentsAndStringsMayDiffer(t *testing.T) {
	oldSrc := "package p\n\n// old doc\nfunc F() string {\n\t// old note\n\treturn \"old message\"\n}\n"
	newSrc := "package p\n\nfunc F() string {\n\treturn \"a different message\"\n}\n"
	code, out := compare(t, oldSrc, newSrc)
	if code != 0 || out != "" {
		t.Fatalf("want exit 0 and no output, got %d %q", code, out)
	}
}

func TestDiffers_aChangedIdentifier(t *testing.T) {
	code, out := compare(t, "package p\n\nfunc F() int {\n\tcount := 1\n\treturn count\n}\n",
		"package p\n\nfunc F() int {\n\ttotal := 1\n\treturn total\n}\n")
	if code != 1 || !strings.HasPrefix(out, "DIFFERS ") || !strings.HasSuffix(strings.TrimSpace(out), "new.go") {
		t.Fatalf("want exit 1 and DIFFERS <new.go>, got %d %q", code, out)
	}
}

func TestDiffers_aChangedCondition(t *testing.T) {
	code, out := compare(t, "package p\n\nfunc F(n int) bool { return n < 3 }\n",
		"package p\n\nfunc F(n int) bool { return n <= 3 }\n")
	if code != 1 || !strings.HasPrefix(out, "DIFFERS ") {
		t.Fatalf("want exit 1 and DIFFERS, got %d %q", code, out)
	}
}

func TestDiffers_aChangedNumber(t *testing.T) {
	code, out := compare(t, "package p\n\nconst Limit = 9\n", "package p\n\nconst Limit = 10\n")
	if code != 1 || !strings.HasPrefix(out, "DIFFERS ") {
		t.Fatalf("want exit 1 and DIFFERS, got %d %q", code, out)
	}
}

func TestDirectivesCount_aRemovedGoDirective(t *testing.T) {
	oldSrc := "//go:build linux\n\npackage p\n\nfunc F() {}\n"
	newSrc := "package p\n\nfunc F() {}\n"
	code, out := compare(t, oldSrc, newSrc)
	if code != 1 || !strings.HasPrefix(out, "DIFFERS ") {
		t.Fatalf("want exit 1 and DIFFERS, got %d %q", code, out)
	}
}

func TestParseError_exitsTwo(t *testing.T) {
	code, _ := compare(t, "package p\n", "package p\nfunc (\n")
	if code != 2 {
		t.Fatalf("want exit 2, got %d", code)
	}
}
