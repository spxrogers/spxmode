package main

import (
	"bytes"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func compare(t *testing.T, oldSrc, newSrc string, flags ...string) (int, string) {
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
	code := run(append(flags, oldPath, newPath), &out, &errOut)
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

func wantDiffers(t *testing.T, oldSrc, newSrc string) {
	t.Helper()
	code, out := compare(t, oldSrc, newSrc)
	if code != 1 || !strings.HasPrefix(out, "DIFFERS ") {
		t.Fatalf("want exit 1 and DIFFERS, got %d %q", code, out)
	}
}

func TestDiffers_aChangedImportPath(t *testing.T) {
	wantDiffers(t, "package p\n\nimport \"math/rand\"\n\nvar _ = rand.Int\n",
		"package p\n\nimport \"crypto/rand\"\n\nvar _ = rand.Int\n")
}

func TestDiffers_aChangedStructTag(t *testing.T) {
	wantDiffers(t, "package p\n\ntype T struct {\n\tA int `json:\"a\"`\n}\n",
		"package p\n\ntype T struct {\n\tA int `json:\"b\"`\n}\n")
}

func TestDiffers_aChangedCgoPreamble(t *testing.T) {
	wantDiffers(t, "package p\n\n/*\nint f(void) { return 1; }\n*/\nimport \"C\"\n",
		"package p\n\n/*\nint f(void) { return 2; }\n*/\nimport \"C\"\n")
}

func TestDiffers_aRemovedBuildLine(t *testing.T) {
	wantDiffers(t, "// +build linux\n\npackage p\n", "package p\n")
}

func TestDiffers_aRemovedExport(t *testing.T) {
	wantDiffers(t, "package p\n\n//export F\nfunc F() {}\n", "package p\n\nfunc F() {}\n")
}

func TestDiffers_aRemovedLineDirective(t *testing.T) {
	wantDiffers(t, "package p\n\n//line x.go:10\nfunc F() {}\n", "package p\n\nfunc F() {}\n")
}

func TestDiffers_aRemovedBlockLineDirective(t *testing.T) {
	wantDiffers(t, "package p\n\nfunc F() {\n\t/*line x.go:10*/ _ = 1\n}\n", "package p\n\nfunc F() {\n\t_ = 1\n}\n")
}

func TestSame_aChangedBlockComment(t *testing.T) {
	code, out := compare(t, "package p\n\nfunc F() {\n\t/* lines here */ _ = 1\n}\n", "package p\n\nfunc F() {\n\t/* other words */ _ = 1\n}\n")
	if code != 0 || out != "" {
		t.Fatalf("want exit 0 and no output, got %d %q", code, out)
	}
}

func TestDiffers_aChangedRuneLiteral(t *testing.T) {
	wantDiffers(t, "package p\n\nvar r = 'a'\n", "package p\n\nvar r = 'b'\n")
}

func TestDiffers_aChangedEmbedDirective(t *testing.T) {
	wantDiffers(t, "package p\n\nimport _ \"embed\"\n\n//go:embed a.txt\nvar s string\n",
		"package p\n\nimport _ \"embed\"\n\n//go:embed b.txt\nvar s string\n")
}

func TestDirectiveInRawString_isNotADirective(t *testing.T) {
	oldSrc := "package p\n\nvar s = `\n//go:build linux\n`\n"
	newSrc := "package p\n\nvar s = `\nx\n`\n"
	code, out := compare(t, oldSrc, newSrc)
	if code != 0 || out != "" {
		t.Fatalf("want exit 0 and no output, got %d %q", code, out)
	}
}

func TestStrings_changedRawMessageIsSameAndListed(t *testing.T) {
	oldSrc := "package p\n\nimport \"errors\"\n\nvar E = errors.New(`old text`)\n"
	newSrc := "package p\n\nimport \"errors\"\n\nvar E = errors.New(`new text`)\n"
	if code, out := compare(t, oldSrc, newSrc); code != 0 || out != "" {
		t.Fatalf("default: want exit 0 and no output, got %d %q", code, out)
	}
	code, out := compare(t, oldSrc, newSrc, "-strings")
	if code != 0 || !strings.Contains(out, "STRING ") || !strings.Contains(out, ":5: `old text` -> `new text`") {
		t.Fatalf("-strings: want exit 0 and a STRING line, got %d %q", code, out)
	}
}

func TestStrings_changedComparisonIsSameAndListed(t *testing.T) {
	oldSrc := "package p\n\nfunc F(s string) bool { return s == \"admin\" }\n"
	newSrc := "package p\n\nfunc F(s string) bool { return s == \"guest\" }\n"
	if code, out := compare(t, oldSrc, newSrc); code != 0 || out != "" {
		t.Fatalf("default: want exit 0 and no output, got %d %q", code, out)
	}
	code, out := compare(t, oldSrc, newSrc, "-strings")
	if code != 0 || !strings.Contains(out, `:3: "admin" -> "guest"`) {
		t.Fatalf("-strings: want exit 0 and a STRING line, got %d %q", code, out)
	}
}

func TestStrings_noChangeListsNothing(t *testing.T) {
	src := "package p\n\nvar s = \"x\"\n"
	if code, out := compare(t, src, src, "-strings"); code != 0 || out != "" {
		t.Fatalf("want exit 0 and no output, got %d %q", code, out)
	}
}
