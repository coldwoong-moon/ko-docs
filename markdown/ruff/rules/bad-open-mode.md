<!-- 원문: https://docs.astral.sh/ruff/rules/bad-open-mode/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# bad-open-mode (PLW1501)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27bad-open-mode%27%20OR%20PLW1501)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fbad_open_mode.rs#L40" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

`open` 호출에서 유효하지 않은 `mode` 인수를 검사합니다.

## 왜 나쁜가요?

`open` 함수는 파일을 여는 방식(예: 읽기 전용, 쓰기 전용, 추가 전용 등)을 지정하는 `mode` 인수를 받습니다.

Python은 다양한 열기 모드를 지원합니다. `r`, `w`, `a`, `x`는 각각 읽기, 쓰기, 추가, 생성을 제어하며, 이와 함께 `b`(바이너리 모드), `+`(읽기와 쓰기), `U`(유니버설 줄바꿈)를 사용할 수 있습니다. 이 중 마지막은 `r`과 함께 쓸 때만 유효합니다. 이 규칙은 유효하지 않은 모드 조합과 모드 문자열 자체의 유효하지 않은 문자를 모두 감지합니다.

## 예제

```python
with open("file", "rwx") as f:
    content = f.read()
```

다음과 같이 고칩니다.

```python
with open("file", "r") as f:
    content = f.read()
```

## 참고 자료

- [Python 문서: `open`](https://docs.python.org/3/library/functions.html#open)
