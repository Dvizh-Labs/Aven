"""Check both language branches against the static preview without sending mail."""
import json
import re
from pathlib import Path

root = Path('supabase/emails')
preview = Path('mail/index.html').read_text().split('const data=', 1)[1]
examples, _ = json.JSONDecoder().raw_decode(preview)
subjects = json.loads((root/'subjects.json').read_text())
assert len(subjects) == len(examples) == 13
for key, subject in subjects.items():
    html = (root / (key + '.html')).read_text()
    for language in ('ru', 'en'):
        def render(value):
            value = re.sub(r'{{ if eq .Data.aven_lang "en" }}(.*?){{ else }}(.*?){{ end }}',
                           lambda m: m[1 if language == 'en' else 2], value)
            value = value.replace('{{ .ConfirmationURL }}', '#preview').replace('{{ .Token }}', '482915')
            assert '{{' not in value
            return value.replace('https://dvizh-labs.github.io/Aven/mail/', './')
        assert [render(subject), render(html)] == examples[key][language]
    if key in ('confirmation','magic_link','invite','recovery','email_change'):
        assert html.count('href="{{ .ConfirmationURL }}"') == 1
    else:
        assert 'href=' not in html
    assert ('{{ .Token }}' in html) == (key == 'reauthentication')
print('All 13 RU/EN pairs match the preview')
