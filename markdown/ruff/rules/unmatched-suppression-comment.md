<!-- 원문: https://docs.astral.sh/ruff/rules/unmatched-suppression-comment/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unmatched-suppression-comment (RUF104)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.0">0.15.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unmatched-suppression-comment%27%20OR%20RUF104)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Funmatched_suppression_comment.rs#L34" target="_blank">소스 보기</a>
</small>

## 하는 일

짝이 맞지 않는 범위 억제 주석을 검사합니다.

## 왜 나쁜가요?

짝이 맞지 않는 범위 억제 주석은 특히 모듈 스코프에서 의도한 것보다 넓은 코드 영역의 위반을 실수로 억제할 수 있습니다.

## 예제

```python
def foo():
    # ruff: disable[F841]  # unmatched
    unused = 1

    return 2
```

다음과 같이 고칩니다.

```python
def foo():
    # ruff: disable[F841]
    unused = 1
    # ruff: enable[F841]

    return 2
```

## 참고 자료

- [Ruff 오류 억제](https://docs.astral.sh/ruff/linter/#error-suppression)
