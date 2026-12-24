<!-- 원문: https://docs.astral.sh/ruff/rules/sys-version-info0-eq3/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# sys-version-info0-eq3 (YTT201)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.113">v0.0.113</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27sys-version-info0-eq3%27%20OR%20YTT201)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_2020%2Frules%2Fcompare.rs#L95" target="_blank">소스 보기</a>
</small>

**[flake8-2020](../rules.md#flake8-2020-ytt)** 린터에서 가져온 규칙입니다.

## 하는 일

`sys.version_info`가 반환한 주 버전에 대한 동등 비교(예: `sys.version_info[0] == 3` 또는 `sys.version_info[0] != 3`)를 검사합니다.

## 왜 나쁜가요?

`sys.version_info[0] == 3`을 사용하여 주 버전이 Python 3 이상인지 확인하면 주 버전 번호가 올라갈 때(예: Python 4) 실패합니다. 이 비교를 사용하는 코드는 Python 2에서 실행하려던 것일 가능성이 높은데 이제 Python 4에서도 실행되므로, 이는 의도하지 않은 동작일 가능성이 높습니다. 마찬가지로 `sys.version_info[0] != 3`을 사용하여 Python 2인지 확인하는 것도 주 버전 번호가 올라가면 실패합니다.

향후 버전에 대비하려면 대신 `>=`를 사용하여 주 버전 번호가 3 이상인지 확인하거나, `<`를 사용하여 주 버전 번호가 3보다 작은지 확인하세요.

## 예제

```python
import sys

if sys.version_info[0] == 3:
    ...
else:
    print("Python 2")  # This will be printed on Python 4.
```

다음과 같이 고칩니다.

```python
import sys

if sys.version_info >= (3,):
    ...
else:
    print("Python 2")  # This will not be printed on Python 4.
```

## 참고 자료

- [Python 문서: `sys.version`](https://docs.python.org/3/library/sys.html#sys.version)
- [Python 문서: `sys.version_info`](https://docs.python.org/3/library/sys.html#sys.version_info)
