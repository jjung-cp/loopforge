package web

import (
	"regexp"
	"strings"
	"testing"
)

// English is the product's default interface language: every entry point picks
// it before paint, and Chinese is only shown after an explicit 中 choice. The
// sources render Chinese copy and i18n.js rewrites it, so a wrong default in any
// one of these files would leave that surface in the wrong language.
func TestEnglishIsTheDefaultLanguage(t *testing.T) {
	for _, path := range []string{"index.html", "login.html"} {
		src := readThemeSource(t, path)
		if !strings.Contains(src, `<html lang="en" data-lang="en">`) {
			t.Errorf(`%s should open <html lang="en" data-lang="en">`, path)
		}
		if !regexp.MustCompile(`data-lang-value="en"[^>]*aria-checked="true"`).MatchString(src) {
			t.Errorf("%s: the EN option should start checked", path)
		}
		if !regexp.MustCompile(`data-lang-value="zh"[^>]*aria-checked="false"`).MatchString(src) {
			t.Errorf("%s: the 中 option should start unchecked", path)
		}
	}

	chatbot := readThemeSource(t, "../chatbot/index.html")
	if !strings.Contains(chatbot, `<html lang="en">`) {
		t.Error(`chatbot/index.html should open <html lang="en">`)
	}

	boot := readThemeSource(t, "boot.js")
	for _, want := range []string{
		"let lang = 'en';",
		"localStorage.getItem('loopforge.lang') === 'zh' ? 'zh' : 'en'",
		"root.lang = lang === 'zh' ? 'zh-CN' : 'en';",
	} {
		if !strings.Contains(boot, want) {
			t.Errorf("boot.js should keep English the default (%q)", want)
		}
	}

	i18n := readThemeSource(t, "i18n.js")
	for _, want := range []string{
		"const lang = root.dataset.lang === 'zh' ? 'zh' : 'en';",
		"const value = next === 'zh' ? 'zh' : 'en';",
	} {
		if !strings.Contains(i18n, want) {
			t.Errorf("i18n.js should treat Chinese as the explicit option (%q)", want)
		}
	}

	vscode := readThemeSource(t, "vscode.js")
	if !strings.Contains(vscode, "let english = true;") {
		t.Error("vscode.js should default the workspace shell to English")
	}

	preview := readThemeSource(t, "previewui/theme.js")
	if !strings.Contains(preview, "let lang = 'en';") {
		t.Error("previewui/theme.js should default the preview shell to English")
	}
}
