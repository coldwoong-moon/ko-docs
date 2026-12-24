<!-- 원문: https://docs.astral.sh/ruff/rules/batched-without-explicit-strict/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# batched-without-explicit-strict (B911)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.10.0">0.10.0</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27batched-without-explicit-strict%27%20OR%20B911)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fbatched_without_explicit_strict.rs#L53" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

## 하는 일

명시적인 `strict` 매개변수가 없는 `itertools.batched` 호출을 검사합니다.

## 왜 나쁜가요?

기본적으로 이터러블의 길이가 `itertools.batched`의 두 번째 인수로 나누어떨어지지 않으면 마지막 배치가 나머지보다 짧습니다.

Python 3.13에는 배치의 길이가 균일해야 하는지를 제어할 수 있는 `strict` 매개변수가 추가되었습니다. 배치의 길이가 균일하지 않을 때 `ValueError`를 발생시키려면 `strict=True`를 전달하세요. 그렇지 않으면 `strict=False`를 전달하여 의도를 명시하세요.

## 예제

```python
import itertools

itertools.batched(iterable, n)
```

배치의 길이가 균일해야 한다면 대신 다음을 사용하세요.

```python
import itertools

itertools.batched(iterable, n, strict=True)
```

또는 배치의 길이가 균일하지 않아도 된다면 다음을 사용하세요.

```python
import itertools

itertools.batched(iterable, n, strict=False)
```

## 알려진 차이점

업스트림 `B911`과 달리 이 규칙은 무한 이터레이터(예: `itertools.cycle(...)`)를 보고하지 않습니다.

## 옵션

- [`target-version`][target-version]

## 참고 자료

- [Python 문서: `batched`](https://docs.python.org/3/library/itertools.html#batched)

[target-version]: ../settings.md#target-version
