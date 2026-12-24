<!-- 원문: https://docs.astral.sh/ruff/rules/sys-version-info-minor-cmp-int/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# sys-version-info-minor-cmp-int (YTT204)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.113">v0.0.113</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27sys-version-info-minor-cmp-int%27%20OR%20YTT204)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_2020%2Frules%2Fcompare.rs#L185" target="_blank">소스 보기</a>
</small>

**[flake8-2020](../rules.md#flake8-2020-ytt)** 린터에서 가져온 규칙입니다.

## 하는 일

`sys.version_info.minor`를 정수와 비교하는 코드를 검사합니다.

## 왜 나쁜가요?

현재 부 버전 번호만을 기준으로 비교하면 미묘한 버그가 생길 수 있으며, Python 주 버전 번호가 올라가면(예: Python 4) 의도하지 않은 결과가 나올 가능성이 높습니다.

향후 버전에 대비하려면 대신 `sys.version_info`를 주 버전 번호와 부 버전 번호를 포함한 튜플과 비교하세요.

## 예제

```python
import sys

if sys.version_info.minor < 7:
    print("Python 3.6 or earlier.")  # This will be printed on Python 4.0.
```

다음과 같이 고칩니다.

```python
import sys

if sys.version_info < (3, 7):
    print("Python 3.6 or earlier.")
```

## 참고 자료

- [Python 문서: `sys.version`](https://docs.python.org/3/library/sys.html#sys.version)
- [Python 문서: `sys.version_info`](https://docs.python.org/3/library/sys.html#sys.version_info)
