<!-- 원문: https://docs.astral.sh/ruff/rules/readlines-in-for/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# readlines-in-for (FURB129)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [performance](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27readlines-in-for%27%20OR%20FURB129)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Freadlines_in_for.rs#L51" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

파일을 줄 단위로 순회할 때 `readlines()`를 사용하는지 검사합니다.

## 왜 나쁜가요?

`readlines()`를 호출하여 파일의 모든 줄을 순회하는 것보다 파일 객체를 직접 순회하는 것이 더 편리하고 성능도 좋습니다.

## 예제

```python
with open("file.txt") as fp:
    for line in fp.readlines():
        ...
```

다음과 같이 고칩니다.

```python
with open("file.txt") as fp:
    for line in fp:
        ...
```

## 수정 안전성

`readlines()` 호출에 주석이 있으면 주석이 제거될 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

예를 들어 다음과 같은 경우 수정이 안전하지 않은 것으로 표시됩니다.

```python
with open("file.txt") as fp:
    for line in (  # comment
        fp.readlines()  # comment
    ):
        ...
```

## 참고 자료

- [Python 문서: `io.IOBase.readlines`](https://docs.python.org/3/library/io.html#io.IOBase.readlines)
