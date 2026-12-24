<!-- 원문: https://docs.astral.sh/ruff/rules/falsy-dict-get-fallback/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# falsy-dict-get-fallback (RUF056)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.8.5">0.8.5</a>부터) ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27falsy-dict-get-fallback%27%20OR%20RUF056)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Ffalsy_dict_get_fallback.rs#L45" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

불리언 검사 위치에 있는 `dict.get(key, falsy_value)` 호출을 검사합니다.

## 왜 나쁜가요?

기본 대체값인 `None`은 이미 거짓으로 평가됩니다.

## 예제

```python
options = {"verbose": True}
if options.get("verbose", False):
    ...
```

다음과 같이 고칩니다.

```python
options = {"verbose": True}
if options.get("verbose"):
    ...
```

## 수정 안전성

이 규칙의 수정은 `dict.get()` 호출의 인수 사이에 삭제될 주석이 있는 경우를 제외하고 안전한 것으로 표시됩니다.

## 수정 제공 여부

`dict.get`에 유효하지 않은 인수가 전달된 경우에는 이 규칙의 수정을 사용할 수 없습니다. [문서][documentation]에 나와 있듯이 `dict.get`은 위치 전용 인수 두 개를 받으므로, 인수가 두 개보다 많거나 키워드 인수가 하나라도 있으면 유효하지 않은 경우로 판별합니다.

[documentation]: https://docs.python.org/3/library/stdtypes.html#dict.get
