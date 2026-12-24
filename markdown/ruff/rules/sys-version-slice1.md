<!-- 원문: https://docs.astral.sh/ruff/rules/sys-version-slice1/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# sys-version-slice1 (YTT303)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.113">v0.0.113</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27sys-version-slice1%27%20OR%20YTT303)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_2020%2Frules%2Fsubscript.rs#L164" target="_blank">소스 보기</a>
</small>

**[flake8-2020](../rules.md#flake8-2020-ytt)** 린터에서 가져온 규칙입니다.

## 하는 일

`sys.version[:1]` 사용을 검사합니다.

## 왜 나쁜가요?

주 버전 번호가 두 자리 이상이면 주 버전 번호의 첫 번째 자리만 선택됩니다(예: `"10.0"`은 `"1"`로 평가됨). 이는 의도하지 않은 동작일 가능성이 높으며, 버전 문자열을 특정 주 버전 번호와 비교하는 데 사용하면 향후 Python 버전에서 미묘한 버그가 생길 수 있습니다.

대신 `sys.version_info.major`를 사용하여 현재 주 버전 번호를 가져오세요.

## 예제

```python
import sys

sys.version[:1]  # If using Python 10, this evaluates to "1".
```

다음과 같이 고칩니다.

```python
import sys

f"{sys.version_info.major}"  # If using Python 10, this evaluates to "10".
```

## 참고 자료

- [Python 문서: `sys.version`](https://docs.python.org/3/library/sys.html#sys.version)
- [Python 문서: `sys.version_info`](https://docs.python.org/3/library/sys.html#sys.version_info)
