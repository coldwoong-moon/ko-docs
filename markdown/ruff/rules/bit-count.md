<!-- 원문: https://docs.astral.sh/ruff/rules/bit-count/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# bit-count (FURB161)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27bit-count%27%20OR%20FURB161)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Fbit_count.rs#L42" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

1인 비트의 수를 세기(population count) 위해 `bin(...).count("1")`을 사용하는지 검사합니다.

## 왜 나쁜가요?

Python 3.10에서는 `int` 클래스에 `bit_count()` 메서드가 추가되었으며, 이는 `bin(...)`을 통해 이진 표현으로 변환하는 것보다 더 간결하고 효율적입니다.

## 예제

```python
x = bin(123).count("1")
y = bin(0b1111011).count("1")
```

다음과 같이 고칩니다.

```python
x = (123).bit_count()
y = 0b1111011.bit_count()
```

## 수정 안전성

`bin`의 인수를 `__index__`와 `bit_count` 메서드를 구현하는 타입의 인스턴스로 추론할 수 없으면 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. 유효하지 않은 인수에 대해 런타임에 발생하는 예외가 바뀔 수 있기 때문입니다.

## 옵션

- [`target-version`][target-version]

## 참고 자료

- [Python 문서: `int.bit_count`](https://docs.python.org/3/library/stdtypes.html#int.bit_count)

[target-version]: ../settings.md#target-version
