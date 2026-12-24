<!-- 원문: https://docs.astral.sh/ruff/rules/sys-version-cmp-str3/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# sys-version-cmp-str3 (YTT103)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.113">v0.0.113</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27sys-version-cmp-str3%27%20OR%20YTT103)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_2020%2Frules%2Fcompare.rs#L44" target="_blank">소스 보기</a>
</small>

**[flake8-2020](../rules.md#flake8-2020-ytt)** 린터에서 가져온 규칙입니다.

## 하는 일

`sys.version`을 문자열 리터럴과 비교하는 코드 가운데, Python 3.10 이상에서 비교가 `False`로 평가되는 것을 검사합니다.

## 왜 나쁜가요?

`sys.version`을 문자열과 비교하면 의미가 아니라 사전순으로 비교가 수행되므로 오류가 발생하기 쉽고 미묘한 버그가 생길 수 있습니다. 예를 들어 Python 3.10을 사용하면 `"3.10"`이 사전순으로 `"3.9"`보다 "작으므로" `sys.version > "3.9"`는 `False`로 평가됩니다.

대신 `sys.version_info`를 사용하여 현재 주 버전과 부 버전 번호를 튜플로 가져오세요. 이 튜플은 다른 튜플과 문제없이 비교할 수 있습니다.

## 예제

```python
import sys

sys.version > "3.9"  # `False` on Python 3.10.
```

다음과 같이 고칩니다.

```python
import sys

sys.version_info > (3, 9)  # `True` on Python 3.10.
```

## 참고 자료

- [Python 문서: `sys.version`](https://docs.python.org/3/library/sys.html#sys.version)
- [Python 문서: `sys.version_info`](https://docs.python.org/3/library/sys.html#sys.version_info)
