<!-- 원문: https://docs.astral.sh/ruff/rules/legacy-type-comment/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# legacy-type-comment (PYI033)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.254">v0.0.254</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27legacy-type-comment%27%20OR%20PYI033)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pyi%2Frules%2Flegacy_type_comment.rs#L34" target="_blank">소스 보기</a>
</small>

**[flake8-pyi](../rules.md#flake8-pyi-pyi)** 린터에서 가져온 규칙입니다.

## 하는 일

타입 주석의 사용(예: `x = 1  # type: int`)을 검사합니다.

기본적으로 이 검사는 스텁 파일에서만 실행됩니다. [`preview`][preview] 모드가 활성화되어 있으면 `.py` 파일에서도 실행됩니다.

## 왜 나쁜가요?

타입 주석은 느슨하게 사용 중단된(soft-deprecated) 타입 어노테이션 형식입니다. ty와 Pyrefly를 비롯한 일부 최신 타입 검사기에서는 지원되지 않으며, 3.5 이하처럼 수명이 종료된 Python 버전을 지원할 때만 필요합니다. 런타임에 실행되지 않는 스텁 파일에서는 전혀 필요하지 않습니다.

이 규칙은 `# type: ignore` 억제 주석에는 적용되지 않습니다.

## 예제

```pyi
x = 1  # type: int
```

다음과 같이 고칩니다.

```pyi
x: int = 1
```

[preview]: ../settings.md#preview
