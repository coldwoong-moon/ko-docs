<!-- 원문: https://docs.astral.sh/ruff/rules/ruff-static-key-dict-comprehension/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# ruff-static-key-dict-comprehension (RUF011)

<small>
제거됨(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.0">v0.2.0</a>부터) ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27ruff-static-key-dict-comprehension%27%20OR%20RUF011)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fstatic_key_dict_comprehension.rs#L31" target="_blank">소스 보기</a>
</small>

**경고: 이 규칙은 제거되었으며 문서는 기록 목적으로만 제공됩니다.**

## 제거됨

이 규칙은 `flake8-bugbear`에 구현되었으며 [B035]로 다시 매핑되었습니다.

## 하는 일

문자열 리터럴이나 컴프리헨션 밖에서 정의한 변수처럼 정적 키를 사용하는 딕셔너리 컴프리헨션을 검사합니다.

## 왜 나쁜가요?

딕셔너리 컴프리헨션에서 문자열 리터럴 같은 정적 키를 사용하는 것은 대개 실수입니다. 컴프리헨션이 여러 값을 순회하더라도 키가 하나뿐인 딕셔너리가 만들어지기 때문입니다.

## 예제

```python
data = ["some", "Data"]
{"key": value.upper() for value in data}
```

다음과 같이 고칩니다.

```python
data = ["some", "Data"]
{value: value.upper() for value in data}
```

[b035]: https://docs.astral.sh/ruff/rules/static-key-dict-comprehension/
