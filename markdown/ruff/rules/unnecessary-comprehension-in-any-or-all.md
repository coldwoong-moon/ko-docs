<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-comprehension-in-any-or-all/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-comprehension-in-any-or-all (C419)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.262">v0.0.262</a>에서 추가 ·
분류: [performance](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-comprehension-in-any-or-all%27%20OR%20C419)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_comprehensions%2Frules%2Funnecessary_comprehension_in_any_or_all.rs#L62" target="_blank">소스 보기</a>
</small>

**[flake8-comprehensions](../rules.md#flake8-comprehensions-c4)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`any()` 또는 `all()`에 전달된 리스트 컴프리헨션이나 집합 컴프리헨션을 검사합니다.

## 왜 나쁜가요?

두 함수 모두 제너레이터 표현식을 받으므로 임시 리스트나 집합을 할당하지 않아도 됩니다.

`any`와 `all`은 순회를 단락하여 많은 시간을 절약할 수도 있습니다. 불필요한 컴프리헨션은 입력 이터러블 전체를 강제로 순회하게 하므로 단락의 이점을 포기하게 됩니다. 예를 들어 일찍 단락할 수 있는 경우에 `all`에 리스트 컴프리헨션을 사용할 때와 제너레이터를 사용할 때의 성능을 비교해 보세요(후자가 거의 40배 빠름).

```console
In [1]: %timeit all([i for i in range(1000)])
8.14 µs ± 25.4 ns per loop (mean ± std. dev. of 7 runs, 100,000 loops each)

In [2]: %timeit all(i for i in range(1000))
212 ns ± 0.892 ns per loop (mean ± std. dev. of 7 runs, 1,000,000 loops each)
```

이 성능 향상은 단락 덕분입니다. 이터러블 전체를 순회해야 하는 경우에는 컴프리헨션 버전이 조금 더 빠를 수도 있습니다. 리스트 할당 오버헤드가 제너레이터 오버헤드보다 반드시 큰 것은 아닙니다.

이 규칙을 적용하면 코드가 단순해지고 대개 메모리가 절약되지만, 단락이 없으면 성능이 향상되지 않을 수 있습니다. (성능이 약간 저하될 수도 있지만 차이는 대개 작습니다.)

## 예제

```python
any([x.id for x in bar])
all([x.id for x in bar])
```

다음과 같이 고칩니다.

```python
any(x.id for x in bar)
all(x.id for x in bar)
```

## 수정 안전성

순회에 부수 효과가 있으면 지연 평가와 단락 때문에 코드의 동작이 바뀔 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. 일부 컴프리헨션을 다시 작성할 때 주석이 누락될 수도 있습니다.

## 함께 보기

`sum()`, `min()`, `max()`에 대해서는 \[`unnecessary-comprehension-in-reduction`\][unnecessary-comprehension-in-reduction]을 참고하세요.

\[`unnecessary-comprehension-in-reduction`\]\[unnecessary-comprehension-in-reduction\]: https://docs.astral.sh/ruff/rules/unnecessary-comprehension-in-reduction/
