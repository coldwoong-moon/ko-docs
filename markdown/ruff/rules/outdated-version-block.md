<!-- 원문: https://docs.astral.sh/ruff/rules/outdated-version-block/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# outdated-version-block (UP036)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.240">v0.0.240</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27outdated-version-block%27%20OR%20UP036)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Foutdated_version_block.rs#L55" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`sys.version_info` 비교로 제어되는 조건 블록 중 지원하는 최소 Python 버전에 비해 오래된 것을 검사합니다.

## 왜 나쁜가요?

Python에서는 `sys.version_info` 튜플과 비교하여 활성 Python 버전에 따라 조건부로 코드를 실행할 수 있습니다.

코드 블록이 지원하는 최소 버전보다 오래된 Python 버전에서만 실행된다면 제거해야 합니다.

## 예제

```python
import sys

if sys.version_info < (3, 0):
    print("py2")
else:
    print("py3")
```

다음과 같이 고칩니다.

```python
print("py3")
```

## 옵션

- [`target-version`][target-version]

## 수정 안전성

이 규칙의 수정은 도달할 수 없는 버전 블록 안의 모든 코드, 주석, 어노테이션을 제거하므로 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `sys.version_info`](https://docs.python.org/3/library/sys.html#sys.version_info)

[target-version]: ../settings.md#target-version
