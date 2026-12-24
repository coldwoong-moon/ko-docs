<!-- 원문: https://docs.astral.sh/ruff/rules/in-dict-keys/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# in-dict-keys (SIM118)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.176">v0.0.176</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27in-dict-keys%27%20OR%20SIM118)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_simplify%2Frules%2Fkey_in_dict.rs#L41" target="_blank">소스 보기</a>
</small>

**[flake8-simplify](../rules.md#flake8-simplify-sim)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`dict.keys()` 호출에 대한 키 존재 여부 검사를 찾습니다.

## 왜 나쁜가요?

주어진 딕셔너리에 키가 있는지 확인할 때는 `key in dict`를 사용하는 것이 `key in dict.keys()`보다 더 읽기 쉽고 효율적이며 의미는 같습니다.

## 예제

```python
key in foo.keys()
```

다음과 같이 고칩니다.

```python
key in foo
```

## 수정 안전성

`key in obj.keys()`에서 `obj`는 딕셔너리*일 수도* 있고 `.keys()` 메서드를 정의한 다른 타입일 수도 있습니다. 후자의 경우 `.keys()` 어트리뷰트를 제거하면 런타임 오류가 발생할 수 있습니다. `obj`의 타입이 딕셔너리임을 알 수 있으면 수정이 안전한 것으로 표시되고, 그렇지 않으면 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 문서: 매핑 타입](https://docs.python.org/3/library/stdtypes.html#mapping-types-dict)
