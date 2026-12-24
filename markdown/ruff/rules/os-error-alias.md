<!-- 원문: https://docs.astral.sh/ruff/rules/os-error-alias/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# os-error-alias (UP024)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.206">v0.0.206</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27os-error-alias%27%20OR%20UP024)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fos_error_alias.rs#L39" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`OSError`의 별칭인 예외의 사용을 검사합니다.

## 왜 나쁜가요?

`OSError`는 운영 체제와 관련된 예외에 사용되는 내장 오류 타입입니다.

Python 3.3에서 `WindowsError`와 같은 여러 다른 예외가 `OSError`의 별칭이 되었습니다. 이 별칭들은 이전 버전의 Python과의 호환성을 위해 남아 있지만 향후 버전에서 제거될 수 있습니다.

더 관용적이고 향후 변경에도 안전한 `OSError`를 직접 사용하세요.

## 예제

```python
raise IOError
```

다음과 같이 고칩니다.

```python
raise OSError
```

## 참고 자료

- [Python 문서: `OSError`](https://docs.python.org/3/library/exceptions.html#OSError)
