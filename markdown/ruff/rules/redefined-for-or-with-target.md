<!-- 원문: https://docs.astral.sh/ruff/rules/redefined-for-or-with-target/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# redefined-for-or-with-target (PLW2901)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.252">v0.0.252</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27redefined-for-or-with-target%27%20OR%20PLW2901)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fredefined_for_or_with_target.rs#L59" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

`for` 루프와 `with` 문에서 정의한 변수가 본문 안에서 다른 `for` 루프나 `with` 문, 또는 직접 대입 등으로 덮어써지는지 검사합니다.

## 왜 나쁜가요?

루프 본문 안에서 루프 변수를 재정의하면 블록의 나머지 부분에서 그 값이 원래 루프 반복의 값과 달라져 버그를 일으킬 가능성이 높습니다.

다른 많은 언어와 달리 Python의 `for` 루프와 `with` 문은 자체 스코프를 정의하지 않습니다. 따라서 바깥쪽 루프와 같은 대상 변수 이름을 사용하는 중첩 루프는 실제로 같은 변수를 재사용하며, 마지막 반복의 값이 바깥쪽 루프의 나머지 부분으로 "새어 나갑니다".

이 실수는 작은 예제에서는 쉽게 발견할 수 있지만, 변수의 정의와 재정의가 동시에 보이지 않을 수 있는 큰 코드 블록에서는 숨겨질 수 있습니다.

## 예제

```python
for i in range(10):
    i = 9
    print(i)  # prints 9 every iteration

for i in range(10):
    for i in range(10):  # original value overwritten
        pass
    print(i)  # also prints 9 every iteration

with path1.open() as f:
    with path2.open() as f:
        f = path2.open()
    print(f.readline())  # prints a line from path2
```

## 옵션

이 규칙은 다음 옵션으로 지정된 더미 변수에 대한 대입을 무시합니다.

- [`lint.dummy-variable-rgx`][lint.dummy-variable-rgx]

[lint.dummy-variable-rgx]: ../settings.md#lint_dummy-variable-rgx
