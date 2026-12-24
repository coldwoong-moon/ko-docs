<!-- 원문: https://docs.astral.sh/ruff/rules/invalid-mock-access/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# invalid-mock-access (PGH005)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.266">v0.0.266</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27invalid-mock-access%27%20OR%20PGH005)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpygrep_hooks%2Frules%2Finvalid_mock_access.rs#L36" target="_blank">소스 보기</a>
</small>

**[pygrep-hooks](../rules.md#pygrep-hooks-pgh)** 린터에서 가져온 규칙입니다.

## 하는 일

모의(mock) 객체를 사용할 때 흔히 저지르는 실수를 검사합니다.

## 왜 나쁜가요?

`mock` 모듈은 모의 객체가 예상된 상호작용을 거쳤는지 확인하는 데 사용할 수 있는 단언 API를 제공합니다. 이 규칙은 이 API를 사용할 때 흔히 저지르는 실수를 검사합니다.

예를 들어 모의 객체의 메서드 호출로 바꿔야 하는 모의 객체 어트리뷰트 접근을 검사합니다.

## 예제

```python
my_mock.assert_called
```

다음과 같이 고칩니다.

```python
my_mock.assert_called()
```
