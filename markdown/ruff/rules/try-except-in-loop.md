<!-- 원문: https://docs.astral.sh/ruff/rules/try-except-in-loop/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# try-except-in-loop (PERF203)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.276">v0.0.276</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27try-except-in-loop%27%20OR%20PERF203)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fperflint%2Frules%2Ftry_except_in_loop.rs#L80" target="_blank">소스 보기</a>
</small>

**[Perflint](../rules.md#perflint-perf)** 린터에서 가져온 규칙입니다.

## 하는 일

`for` 및 `while` 루프 안에서 `try`-`except`로 예외를 처리하는지 검사합니다.

## 왜 나쁜가요?

`try`-`except` 블록을 통한 예외 처리는 예외 발생 여부와 관계없이 어느 정도 성능 오버헤드를 일으킵니다.

코드를 최적화하는 데 두 가지 기법을 사용할 수 있습니다.

1. 각 반복을 별도의 `try`-`except` 블록으로 감싸는 대신 루프 전체를 `try`-`except` 블록에 넣도록 코드를 리팩터링합니다.
1. 애초에 예외가 발생하지 않도록 하는 "도약하기 전에 살펴보라(Look Before You Leap)" 관용구를 사용하여 `try`-`except` 블록을 사용할 필요 자체를 없앱니다.

이 규칙은 "제로 비용" 예외 처리를 도입한 3.11보다 이전의 Python 버전에만 적용됩니다. 그러나 Python 3.11 이상에서도 촘촘한 루프에서 예외 처리를 피하도록 코드를 리팩터링하면 경우에 따라 속도가 크게 향상될 수 있습니다. 제로 비용 예외 처리는 `try`-`except` 블록에서 예외가 발생하지 않는 "정상 경로(happy path)"에서만 비용이 없기 때문입니다.

모든 `perflint` 규칙과 마찬가지로 이 규칙은 마이크로 최적화만을 위한 것입니다. 많은 경우 성능에 미치는 영향은 무시할 만합니다.

## 예제

```python
string_numbers: list[str] = ["1", "2", "three", "4", "5"]

# `try`/`except` that could be moved out of the loop:
int_numbers: list[int] = []
for num in string_numbers:
    try:
        int_numbers.append(int(num))
    except ValueError as e:
        print(f"Couldn't convert to integer: {e}")
        break

# `try`/`except` used when "look before you leap" idioms could be used:
number_names: dict[int, str] = {1: "one", 3: "three", 4: "four"}
for number in range(5):
    try:
        name = number_names[number]
    except KeyError:
        continue
    else:
        print(f"The name of {number} is {name}")
```

다음과 같이 고칩니다.

```python
string_numbers: list[str] = ["1", "2", "three", "4", "5"]

int_numbers: list[int] = []
try:
    for num in string_numbers:
        int_numbers.append(int(num))
except ValueError as e:
    print(f"Couldn't convert to integer: {e}")

number_names: dict[int, str] = {1: "one", 3: "three", 4: "four"}
for number in range(5):
    name = number_names.get(number)
    if name is not None:
        print(f"The name of {number} is {name}")
```

## 옵션

- [`target-version`][target-version]

[target-version]: ../settings.md#target-version
