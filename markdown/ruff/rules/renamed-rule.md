<!-- 원문: https://docs.astral.sh/ruff/rules/renamed-rule/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# renamed-rule (RUF202)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.17.5">0.17.5</a>부터) ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27renamed-rule%27%20OR%20RUF202)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Frenamed_rule.rs#L33" target="_blank">소스 보기</a>
</small>

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

Ruff 구성 파일과 인라인 스크립트 메타데이터에서 리디렉션된 규칙 이름, 코드, 접두사를 검사합니다.

## 왜 나쁜가요?

리디렉션된 선택자도 여전히 대체 선택자와 같은 규칙을 선택합니다. 현재 선택자를 사용하면 Ruff 문서에서 해당 규칙을 찾기 더 쉽습니다.

## 예제

```toml
[tool.ruff.lint]
select = ["TCH"]
ignore = ["TCH002"]
```

다음과 같이 고칩니다.

```toml
[tool.ruff.lint]
select = ["TC"]
ignore = ["TC002"]
```
