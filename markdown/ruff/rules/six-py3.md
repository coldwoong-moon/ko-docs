<!-- 원문: https://docs.astral.sh/ruff/rules/six-py3/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# six-py3 (YTT202)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.113">v0.0.113</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27six-py3%27%20OR%20YTT202)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_2020%2Frules%2Fname_or_attribute.rs#L39" target="_blank">소스 보기</a>
</small>

**[flake8-2020](../rules.md#flake8-2020-ytt)** 린터에서 가져온 규칙입니다.

## 하는 일

`six.PY3` 사용을 검사합니다.

## 왜 나쁜가요?

`six.PY3`은 Python 4 이상에서 `False`로 평가됩니다. 이는 의도하지 않은 동작일 가능성이 높으며, Python 2에서 실행하려던 코드가 Python 4에서도 실행되게 할 수 있습니다.

대신 `not six.PY2`를 사용하여 현재 Python 주 버전이 2와 같지 *않은지* 확인하면 향후 버전에도 코드가 올바르게 동작합니다.

## 예제

```python
import six

six.PY3  # `False` on Python 4.
```

다음과 같이 고칩니다.

```python
import six

not six.PY2  # `True` on Python 4.
```

## 참고 자료

- [PyPI: `six`](https://pypi.org/project/six/)
- [Six 문서: `six.PY2`](https://six.readthedocs.io/#six.PY2)
- [Six 문서: `six.PY3`](https://six.readthedocs.io/#six.PY3)
