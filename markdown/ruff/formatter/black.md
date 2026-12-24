<!-- 원문: https://docs.astral.sh/ruff/formatter/black/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# Black과의 알려진 차이점

이 문서에서는 Black과 Ruff 포매터 사이의 알려진 의도적인 코드 스타일 차이를 나열합니다.

의도하지 않은 차이점의 목록은 [이슈 트래커](https://github.com/astral-sh/ruff/issues?q=is%3Aopen+is%3Aissue+label%3Aformatter)를 참고하세요.

### 후행 줄 끝 주석

Black은 문에 줄 끝 주석이 있더라도 문 전체를 한 줄에 맞추는 것을 우선합니다. 이런 경우 Black은 문을 접고 주석을 접힌 문의 끝으로
옮깁니다.

```python
# Input
while (
    cond1  # almost always true
    and cond2  # almost never true
):
    print("Do something")

# Black
while cond1 and cond2:  # almost always true  # almost never true
    print("Do something")
```

Ruff는 [Prettier](https://prettier.io/)처럼 후행 줄 끝 주석이 있는 모든 문을 펼칩니다. 예를 들어 Ruff는 위 스니펫에서 `while`
조건을 접지 않습니다. 이렇게 하면 세로 공간을 더 차지하는 대신, 주석이 원래 위치 가까이에 남아 원래 의도를 유지합니다.

이미 Black으로 형식을 지정한 코드에서는 Ruff의 출력이 달라지지 않아야 하므로, 이 차이는 형식을 지정하지 않은 코드에만 영향을 줍니다.

### 줄 너비를 계산할 때 프라그마 주석 무시

프라그마 주석(`# type`, `# noqa`, `# pyright`, `# pylint` 등)은 줄의 너비를 계산할 때 무시됩니다. `# explanation  # noqa: F401`
같은 혼합 주석의 경우 프라그마 접미사만 무시되고, 앞에 있는 주석 텍스트는 여전히 줄 너비에 포함됩니다. 이렇게 하면 Ruff가 프라그마
주석을 옮겨서 의미와 동작을 바꾸는 것을 막을 수 있습니다.

자세한 내용은 Ruff의 [프라그마 주석 처리 제안](https://github.com/astral-sh/ruff/discussions/6670)을 참고하세요.

이는 [Pyink](https://github.com/google/pyink)와 비슷하지만 Black과는 다릅니다. Black은 `# type` 주석이 있는 줄을 나누지
않지만([#997](https://github.com/psf/black/issues/997)), 그 외에는 프라그마 주석을 특별히 처리하지 않습니다.

Ruff는 후행 줄 끝 주석을 펼치므로, `# noqa`를 줄 끝으로 옮기면 `first()`와 `second()` 모두에서 오류를 억제하게 되는 다음과 같은
경우에도 프라그마 주석을 옮기지 않습니다.

```python
# Input
[
    first(),  # noqa
    second()
]

# Black
[first(), second()]  # noqa

# Ruff
[
    first(),  # noqa
    second(),
]
```

### 줄 너비와 줄 길이

Ruff는 줄이 맞는지 판단하는 데 줄의 유니코드 너비를 사용합니다. Black은 문자열에는 유니코드 너비를, 다른 모든 토큰에는 문자 너비를
사용합니다. Ruff는 식별자와 주석에_도_ 유니코드 너비를 사용합니다.

### 긴 중첩 표현식을 괄호로 감싸기

Black 24 이상은 함수 매개변수의 긴 조건 표현식과 타입 어노테이션을 괄호로 감쌉니다.

```python
# Black
[
    "____________________________",
    "foo",
    "bar",
    (
        "baz"
        if some_really_looooooooong_variable
        else "some other looooooooooooooong value"
    ),
]


def foo(
    i: int,
    x: (
        Loooooooooooooooooooooooong
        | Looooooooooooooooong
        | Looooooooooooooooooooong
        | Looooooong
    ),
    *,
    s: str,
) -> None:
    pass

# Ruff
[
    "____________________________",
    "foo",
    "bar",
    "baz"
    if some_really_looooooooong_variable
    else "some other looooooooooooooong value",
]


def foo(
    i: int,
    x: Loooooooooooooooooooooooong
    | Looooooooooooooooong
    | Looooooooooooooooooooong
    | Looooooong,
    *,
    s: str,
) -> None:
    pass
```

(Black 23과 일치하는) Ruff의 형식 지정이 읽기 어렵고 개선이 필요하다는 데 동의합니다. 하지만 특히 표현식 형식 지정을 전체적으로 고려할 때, 긴 중첩 표현식을 괄호로 감싸는 것이 최선의 해결책이라고 확신하지는 않습니다. 그래서 중첩 표현식의 다른 형식 지정 스타일을 탐구할 때까지 결정을 미루고자 합니다. 우려 사항에 대한 상세한 설명과 가능한 대안의 개요는 [psf/Black#4123](https://github.com/psf/black/issues/4123)을 참고하세요.

### 여러 줄 문자열 인자가 하나인 호출 표현식

Black과 Ruff는 모두 호출 표현식에서 여러 줄 문자열 인자 안의 들여쓰기를 유지합니다. 핵심적인 차이는 여는 따옴표의 위치와 닫는 괄호의 위치입니다.

```python
# Input
call(
    """
    A multiline
    string
    """
)

dedent("""
    A multiline
    string
""")

# Black
call("""
    A multiline
    string
    """)

dedent("""
    A multiline
    string
""")


# Ruff
call(
    """
    A multiline
    string
    """
)

dedent("""
    A multiline
    string
""")
```

Black은 2024 스타일의 일부로 항상 들여쓰기를 제거하는 비슷한 스타일 변경을 내놓으려고 했습니다. 하지만 이 변경은 형식이 개선되는 경우를 정당화하기에는 너무 큰 혼란을 주는 것으로 드러났습니다. Ruff는 들여쓰기를 유지하는 새로운 휴리스틱을 도입했습니다. 형식을 개선하면서도 사용자의 혼란을 최소화하는 좋은 절충안이라고 생각합니다.

### 블록 시작 부분의 빈 줄

Black 24 이상은 블록 시작 부분의 빈 줄을 허용하지만 Ruff는 항상 제거합니다.

```python
# Black
if x:

  a = 123

# Ruff
if x:
  a = 123
```

현재는 블록 시작 부분의 빈 줄을 허용하면 [코드를 리팩터링하거나 옮길 때 의도하지 않은 빈 줄이 생길 수 있다](https://github.com/astral-sh/ruff/issues/8893#issuecomment-1867259744)는 점을 우려하고 있습니다. 하지만 나중에 개선된 휴리스틱과 함께 Black의 형식 지정을 채택하는 것을 고려할 것입니다. 이 스타일 변경은 [#9745](https://github.com/astral-sh/ruff/issues/9745)에서 추적하고 있습니다.


### F-문자열

Ruff는 f-문자열의 표현식 부분의 형식을 지정하지만 Black은 그렇지 않습니다.

```python
# Input
f'test{inner   + "nested_string"} including math {5 ** 3 + 10}'

# Black
f'test{inner   + "nested_string"} including math {5 ** 3 + 10}'

# Ruff
f"test{inner + 'nested_string'} including math {5**3 + 10}"
```

형식 지정 스타일에 대한 자세한 내용은 [f-문자열 형식 지정](../formatter.md#f-string-formatting) 섹션을 참고하세요.

### 암시적으로 연결된 문자열

전체 문자열이 한 줄에 들어가면 Ruff는 암시적으로 연결된 문자열을 병합합니다.

```python
# Input
def test(max_history):
    raise argparse.ArgumentTypeError(
        f"The value of `--max-history {max_history}` " f"is not a positive integer."
    )

# Black
def test(max_history):
    raise argparse.ArgumentTypeError(
        f"The value of `--max-history {max_history}` " f"is not a positive integer."
    )

# Ruff
def test(max_history):
    raise argparse.ArgumentTypeError(
        f"The value of `--max-history {max_history}` is not a positive integer."
    )
```

Black의 불안정(unstable) 스타일도 같은 형식 지정을 적용합니다.

드문 경우지만 Ruff가 암시적으로 연결된 문자열을 자동으로 병합할 수 없을 때가 있습니다. 이런 경우 문자열이 여러 줄로 작성되어 있었다면
Ruff는 그대로 여러 줄로 유지합니다.

```python
# Input
a = (
    r"aaaaaaa"
    "bbbbbbbbbbbb"
)

# Black
a = r"aaaaaaa" "bbbbbbbbbbbb"

# Ruff
a = (
    r"aaaaaaa"
    "bbbbbbbbbbbb"
)
```

이렇게 하면 `ISC001`과의 호환성이 보장됩니다([#8272](https://github.com/astral-sh/ruff/issues/8272)).

### `assert` 문

Black과 달리 Ruff는 단언을 나누는 것보다 메시지를 나누는 것을 선호합니다. 이는 Ruff와 Black 모두 대입 대상을 나누는 것보다 대입 값을 나누는 것을 선호하는 것과 비슷합니다.

```python
# Input
assert (
    len(policy_types) >= priority + num_duplicates
), f"This tests needs at least {priority+num_duplicates} many types."


# Black
assert (
    len(policy_types) >= priority + num_duplicates
), f"This tests needs at least {priority+num_duplicates} many types."

# Ruff
assert len(policy_types) >= priority + num_duplicates, (
    f"This tests needs at least {priority + num_duplicates} many types."
)
```

### `global`과 `nonlocal` 이름을 연속 문자로 여러 줄에 나눔

`global`이나 `nonlocal` 문에 여러 이름이 있고 구성된 줄 너비를 초과하면, Ruff는 연속 문자를 사용하여 여러 줄로 나눕니다.

```python
# Input
global analyze_featuremap_layer, analyze_featuremapcompression_layer, analyze_latencies_post, analyze_motions_layer, analyze_size_model

# Ruff
global \
    analyze_featuremap_layer, \
    analyze_featuremapcompression_layer, \
    analyze_latencies_post, \
    analyze_motions_layer, \
    analyze_size_model
```

### 임포트의 후행 단독 줄 주석을 다음 줄로 옮기지 않음

Black은 임포트와 후행 단독 줄 주석 사이에 빈 줄 하나를 강제합니다. Ruff는 이런 주석을 제자리에 둡니다.

```python
# Input
import os
# comment

import sys

# Black
import os

# comment

import sys

# Ruff
import os
# comment

import sys
```

### await 대상 컬렉션을 감싼 괄호를 유지하지 않음

Black은 await 대상 컬렉션을 감싼 괄호를 유지합니다.

```python
await ([1, 2, 3])
```

Ruff는 대신 괄호를 제거합니다.

```python
await [1, 2, 3]
```

이는 다른 await 표현식의 형식 지정과 더 일관적입니다. Ruff와 Black은 모두 예를 들어 `await (1)`을 감싼 괄호를 제거하며, 예를 들어
`await (x := 1)`처럼 구문상 필요한 경우에만 괄호를 유지합니다.

### 어트리뷰트 접근의 암시적 문자열 연결

형식을 지정하지 않은 다음 코드가 있다고 합시다.

```python
print("aaaaaaaaaaaaaaaa" "aaaaaaaaaaaaaaaa".format(bbbbbbbbbbbbbbbbbb + bbbbbbbbbbbbbbbbbb))
```

내부적으로 Black의 로직은 먼저 가장 바깥쪽 `print` 호출을 펼칩니다.

```python
print(
    "aaaaaaaaaaaaaaaa" "aaaaaaaaaaaaaaaa".format(bbbbbbbbbbbbbbbbbb + bbbbbbbbbbbbbbbbbb)
)
```

인자가 _여전히_ 너무 길기 때문에 Black은 분할 우선순위가 가장 높은 연산자에서 나눕니다. 이 경우 Black은 암시적 문자열 연결에서
나누어 다음과 같은 Black 형식의 코드를 만듭니다.

```python
print(
    "aaaaaaaaaaaaaaaa"
    "aaaaaaaaaaaaaaaa".format(bbbbbbbbbbbbbbbbbb + bbbbbbbbbbbbbbbbbb)
)
```

Ruff는 줄을 나눌 때 암시적 연결에 "더 낮은" 우선순위를 부여합니다. 그 결과 Ruff는 위 코드를 다음과 같이 형식 지정합니다.

```python
print(
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa".format(bbbbbbbbbbbbbbbbbb + bbbbbbbbbbbbbbbbbb)
)
```

일반적으로 Black은 암시적 문자열 연결이 한 줄에 들어갈 _수 있더라도_ Ruff보다 더 자주 여러 줄로 나눕니다. 반면 Ruff는 구성된 줄
너비에 맞추기 위해 필요한 경우가 아니면 이런 연결을 나누지 않습니다.

### 표현식의 단독 줄 주석이 표현식을 펼치게 하지 않음

다음과 같은 표현식이 있다고 합시다.

```python
(
    # A comment in the middle
    some_example_var and some_example_var not in some_example_var
)
```

Black은 주석을 `some_example_var`와 연결하여 두 줄로 나눕니다.

```python
(
    # A comment in the middle
    some_example_var
    and some_example_var not in some_example_var
)
```

Ruff는 대신 주석을 불리언 표현식 전체와 연결하여 처음 형식을 유지합니다.

```python
(
    # A comment in the middle
    some_example_var and some_example_var not in some_example_var
)
```

### 펼쳐진 튜플은 괄호로 감쌈

Ruff는 (몇 가지 예외를 제외하고) 튜플을 괄호로 감싸는 경향이 있고, Black은 튜플의 괄호를 더 자주 제거하는 경향이 있습니다.

특히 Ruff는 여러 줄로 펼쳐지는 튜플에 항상 괄호를 삽입합니다.

```python
# Input
(a, b), (c, d,)

# Black
(a, b), (
    c,
    d,
)

# Ruff
(
    (a, b),
    (
        c,
        d,
    ),
)
```

여기에는 한 가지 예외가 있습니다. `for` 루프에서는 Ruff와 Black 모두 불필요한 괄호를 삽입하지 않습니다.

```python
# Input
for a, [b, d,] in c:
    pass

# Black
for a, [
    b,
    d,
] in c:
    pass

# Ruff
for a, [
    b,
    d,
] in c:
    pass
```

### 요소가 하나인 튜플은 항상 괄호로 감쌈

Ruff는 요소가 하나인 튜플에 항상 괄호를 삽입하지만, Black은 일부 경우에 생략합니다.

```python
# Input
(a, b),

# Black
(a, b),

# Ruff
((a, b),)
```

요소가 하나인 튜플을 괄호로 감싸면 시각적으로 구별되고, 불필요한 후행 쉼표로 인해 "우연히" 튜플이 만들어지는 것을 피하는 데 도움이
됩니다(예: [#17181](https://github.com/django/django/pull/17181) 참고).


### 호출 체인 대입 값을 감싼 괄호를 유지하지 않음

다음 코드가 있다고 합시다.

```python
def update_emission_strength():
    (
        get_rgbw_emission_node_tree(self)
        .nodes["Emission"]
        .inputs["Strength"]
        .default_value
    ) = (self.emission_strength * 2)
```

Black은 `(self.emission_strength * 2)`의 괄호를 유지하지만 Ruff는 제거합니다.

다음과 같은 더 단순한 대입에서는 Black과 Ruff 모두 이런 괄호를 제거합니다.

```python
# Input
def update_emission_strength():
    value = (self.emission_strength * 2)

# Black
def update_emission_strength():
    value = self.emission_strength * 2

# Ruff
def update_emission_strength():
    value = self.emission_strength * 2
```

### 일부 경우 호출 체인 호출을 다르게 나눔

Black은 때때로 Ruff와 다르게 호출 체인을 나눕니다. 특히 Black은 다음과 같이 체인의 마지막 호출의 인자를 펼치는 경우가 있습니다.

```python
# Input
df.drop(
    columns=["aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"]
).drop_duplicates().rename(
    columns={
        "a": "a",
    }
).to_csv(path / "aaaaaa.csv", index=False)

# Black
df.drop(
    columns=["aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"]
).drop_duplicates().rename(
    columns={
        "a": "a",
    }
).to_csv(
    path / "aaaaaa.csv", index=False
)

# Ruff
df.drop(
    columns=["aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"]
).drop_duplicates().rename(
    columns={
        "a": "a",
    }
).to_csv(path / "aaaaaa.csv", index=False)
```

Ruff는 구성된 줄 너비에 맞추기 위해 필요한 경우에만 인자를 펼칩니다.

Black이 이런 마지막 호출의 인자 나누기를 항상 적용하는 것은 아닙니다. 예를 들어 Black과 Ruff는 모두 다음을 동일하게 형식 지정합니다.

```python
# Input
df.drop(
    columns=["aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"]
).drop_duplicates(a).rename(
    columns={
        "a": "a",
    }
).to_csv(
    path / "aaaaaa.csv", index=False
).other(a)

# Black
df.drop(columns=["aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"]).drop_duplicates(a).rename(
    columns={
        "a": "a",
    }
).to_csv(path / "aaaaaa.csv", index=False).other(a)

# Ruff
df.drop(columns=["aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"]).drop_duplicates(a).rename(
    columns={
        "a": "a",
    }
).to_csv(path / "aaaaaa.csv", index=False).other(a)
```

마찬가지로 일부 경우 Ruff는 구성된 줄 너비에 표현식이 들어갈 수 있다면 Black보다 더 적극적으로 복합 이항 표현식을 접습니다.

```python
# Black
assert AAAAAAAAAAAAAAAAAAAAAA.bbbbbb.fooo(
    aaaaaaaaaaaa=aaaaaaaaaaaa
).ccccc() == (len(aaaaaaaaaa) + 1) * fooooooooooo * (
    foooooo + 1
) * foooooo * len(
    list(foo(bar(4, foo), foo))
)

# Ruff
assert AAAAAAAAAAAAAAAAAAAAAA.bbbbbb.fooo(
    aaaaaaaaaaaa=aaaaaaaaaaaa
).ccccc() == (len(aaaaaaaaaa) + 1) * fooooooooooo * (
    foooooo + 1
) * foooooo * len(list(foo(bar(4, foo), foo)))
```

### Python 3.8 이하를 대상으로 하는 단일 `with` 항목

Black과 달리 Ruff는 컨텍스트 관리자가 하나인 `with` 문에 `while`, `if` 및 다른 복합문과 같은 레이아웃을 사용합니다.

```python
# Input
def run(data_path, model_uri):
    with pyspark.sql.SparkSession.builder.config(
        key="spark.python.worker.reuse", value=True
    ).config(key="spark.ui.enabled", value=False).master(
        "local-cluster[2, 1, 1024]"
    ).getOrCreate():
        # ignore spark log output
        spark.sparkContext.setLogLevel("OFF")
        print(score_model(spark, data_path, model_uri))

# Black
def run(data_path, model_uri):
    with pyspark.sql.SparkSession.builder.config(
        key="spark.python.worker.reuse", value=True
    ).config(key="spark.ui.enabled", value=False).master(
        "local-cluster[2, 1, 1024]"
    ).getOrCreate():
        # ignore spark log output
        spark.sparkContext.setLogLevel("OFF")
        print(score_model(spark, data_path, model_uri))

# Ruff
def run(data_path, model_uri):
    with (
        pyspark.sql.SparkSession.builder.config(
            key="spark.python.worker.reuse", value=True
        )
        .config(key="spark.ui.enabled", value=False)
        .master("local-cluster[2, 1, 1024]")
        .getOrCreate()
    ):
        # ignore spark log output
        spark.sparkContext.setLogLevel("OFF")
        print(score_model(spark, data_path, model_uri))
```

Ruff의 형식 지정은 다른 복합문의 형식 지정과 일치합니다.

```python
def test():
    if (
        pyspark.sql.SparkSession.builder.config(
            key="spark.python.worker.reuse", value=True
        )
        .config(key="spark.ui.enabled", value=False)
        .master("local-cluster[2, 1, 1024]")
        .getOrCreate()
    ):
        # ignore spark log output
        spark.sparkContext.setLogLevel("OFF")
        print(score_model(spark, data_path, model_uri))
```

### `with` 문의 마지막 컨텍스트 관리자를 한 줄로 접을 수 있음

괄호로 감싸지 않은 컨텍스트 관리자가 여러 개 있는 `with` 문을 사용할 때, Ruff는 그렇게 하여 `with` 문이 구성된 줄 너비에 들어갈 수
있다면 마지막 컨텍스트 관리자를 한 줄로 접을 수 있습니다.

한편 Black은 다음 예시처럼 마지막 컨텍스트 관리자를 약간 다르게 나누는 경향이 있습니다.

```python
# Black
with tempfile.TemporaryDirectory() as d1:
    symlink_path = Path(d1).joinpath("testsymlink")
    with tempfile.TemporaryDirectory(dir=d1) as d2, tempfile.TemporaryDirectory(
        dir=d1
    ) as d4, tempfile.TemporaryDirectory(dir=d2) as d3, tempfile.NamedTemporaryFile(
        dir=d4
    ) as source_file, tempfile.NamedTemporaryFile(
        dir=d3
    ) as lock_file:
        pass

# Ruff
with tempfile.TemporaryDirectory() as d1:
    symlink_path = Path(d1).joinpath("testsymlink")
    with tempfile.TemporaryDirectory(dir=d1) as d2, tempfile.TemporaryDirectory(
        dir=d1
    ) as d4, tempfile.TemporaryDirectory(dir=d2) as d3, tempfile.NamedTemporaryFile(
        dir=d4
    ) as source_file, tempfile.NamedTemporaryFile(dir=d3) as lock_file:
        pass
```

Python 3.9 이상을 대상으로 하면 다음과 같이 여러 줄에 걸쳐 더 명확하게 나눌 수 있도록 컨텍스트 관리자를 괄호로 감쌉니다.

```python
with tempfile.TemporaryDirectory() as d1:
    symlink_path = Path(d1).joinpath("testsymlink")
    with (
        tempfile.TemporaryDirectory(dir=d1) as d2,
        tempfile.TemporaryDirectory(dir=d1) as d4,
        tempfile.TemporaryDirectory(dir=d2) as d3,
        tempfile.NamedTemporaryFile(dir=d4) as source_file,
        tempfile.NamedTemporaryFile(dir=d3) as lock_file,
    ):
        pass
```

### 요소가 하나인 목록을 감싼 괄호 유지

목록에 요소가 하나뿐이더라도 Ruff는 목록 요소를 감싼 괄호를 최소 한 쌍 유지합니다. 반면 Black 2025 스타일 이상은 요소가 하나인 목록이
여러 줄이 아니고 괄호를 제거해도 의미가 바뀌지 않으면 괄호를 제거합니다.

```python
# Input
items = [(True)]
items = [(((((True)))))]
items = {(123)}

# Black
items = [True]
items = [True]
items = {123}

# Ruff
items = [(True)]
items = [(True)]
items = {(123)}

```

### 긴 람다 표현식

Ruff와 Black은 모두 람다 매개변수를 한 줄에 유지합니다. 하지만 본문 표현식이 구성된 줄 길이를 초과하면, Ruff는 추가로 람다 본문을
괄호로 감싸고 여러 줄로 나눕니다.


```python
# Ruff
def a():
    return b(
        c,
        d,
        e,
        f=lambda self, *args, **kwargs: (
            baaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa(*args, **kwargs)
        ),
        # More complex expressions also trigger wrapping
        g=lambda self, *args, **kwargs: (
            baaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa(*args, **kwargs) + 1
        ),
    )

# Black
def a():
    return b(
        c,
        d,
        e,
        f=lambda self, *args, **kwargs: baaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa(
            *args, **kwargs
        ),
        # More complex expressions also trigger wrapping
        g=lambda self, *args, **kwargs: baaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa(
            *args, **kwargs
        )
        + 1,
    )
```

### 스텁에서 함수와 데코레이터가 있는 클래스 사이에 빈 줄 하나를 요구

스텁 파일에서 Ruff는 함수와 데코레이터가 있는 클래스 사이에 빈 줄 하나를 강제하지만, Black은 그렇지 않습니다.

```python
# Input and Ruff
def hello(): ...

@lambda _, /: _
class A: ...

# Black
def foo(): ...
@decorator
class Bar: ...
```

### 삼중 따옴표 독스트링에서 이스케이프된 따옴표 주위의 추가 공백 피하기

특정 경우에는 따옴표를 이스케이프하게 되거나 따옴표가 너무 많은 상태로 끝나는 것을 피하기 위해 삼중 따옴표 독스트링에 후행 공백을
유지해야 합니다. 하지만 마지막 따옴표가 이스케이프되어 있으면 이는 필요하지 않으며, Ruff는 이를 따릅니다. 반면 Black은 추가 공백을
넣습니다.

```python
# Input and Ruff
class Sample:
    """Hello "World\""""

    def __init__(self, name):
        self.name = name

# Black
class Sample:
    """Hello "World\" """

    def __init__(self, name):
        self.name = name
```
