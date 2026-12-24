<!-- 원문: https://docs.astral.sh/ruff/rules/invalid-suppression-comment/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# invalid-suppression-comment (RUF103)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.0">0.15.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27invalid-suppression-comment%27%20OR%20RUF103)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Finvalid_suppression_comment.rs#L28" target="_blank">소스 보기</a>
</small>

항상 자동으로 수정할 수 있습니다.

## 하는 일

유효하지 않은 억제 주석을 검사합니다

## 왜 나쁜가요?

Ruff는 유효하지 않은 억제 주석을 무시하므로, 혼란을 피하려면 이를 고치거나 제거해야 합니다.

## 예제

```python
# ruff: disable  # missing codes
```

다음과 같이 고칩니다.

```python
# ruff: disable[E501]
```

또는 유효하지 않은 억제 주석을 삭제하세요.

## 참고 자료

- [Ruff 오류 억제](https://docs.astral.sh/ruff/linter/#error-suppression)
