<!-- 원문: https://docs.astral.sh/ruff/rules/zip-without-explicit-strict/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# zip-without-explicit-strict (B905)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.167">v0.0.167</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27zip-without-explicit-strict%27%20OR%20B905)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fzip_without_explicit_strict.rs#L42" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

두 개 이상의 이터러블이나 별표 인수로 호출하면서 명시적인 `strict` 매개변수가 없는 `zip` 호출을 검사합니다.

## 왜 나쁜가요?

기본적으로 `zip`에 전달된 이터러블의 길이가 서로 다르면 결과 이터레이터는 가장 짧은 이터러블의 길이로 조용히 잘립니다. 이는 미묘한 버그로 이어질 수 있습니다.

이터러블의 길이가 균일하지 않을 때 `ValueError`를 발생시키려면 `strict=True`를 전달하세요. 이터러블의 길이가 의도적으로 다른 것이라면 `strict=False`를 전달하여 의도를 명시적으로 나타내세요.

## 예제

```python
zip(a, b)
```

다음과 같이 고칩니다.

```python
zip(a, b, strict=True)
```

## 수정 안전성

이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. `strict=False`를 추가하면 런타임 동작은 유지되지만, 이터러블의 길이가 다른 상황이 가려질 수 있습니다. Ruff는 사용자에게 알려 의도한 동작을 직접 선택하게 하는 편을 택합니다.

## 참고 자료

- [Python 문서: `zip`](https://docs.python.org/3/library/functions.html#zip)
