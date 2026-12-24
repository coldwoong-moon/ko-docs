<!-- 원문: https://docs.astral.sh/ruff/rules/while-one/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# while-one (UP048)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.16.3">0.16.3</a>부터) ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27while-one%27%20OR%20UP048)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Fwhile_one.rs#L33" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

조건으로 `1`을 사용하는 `while` 루프를 검사합니다.

## 왜 나쁜가요?

`while 1:`은 Python 2의 관용구입니다. Python 2에서 `True`는 다시 바인딩할 수 있는 전역 변수여서 반복할 때마다 로드하고 테스트해야 했습니다. Python 3에서는 `True`가 키워드이므로 두 표기 모두 같은 바이트코드로 컴파일되며, `while True:`가 무한 루프임을 더 명확하게 나타냅니다.

## 예제

```python
while 1:
    print("Hello, world!")
```

다음과 같이 고칩니다.

```python
while True:
    print("Hello, world!")
```

## 참고 자료

- [Python 문서: `while`](https://docs.python.org/3/reference/compound_stmts.html#the-while-statement)
- [PEP 285 – Adding a bool type](https://peps.python.org/pep-0285/)
