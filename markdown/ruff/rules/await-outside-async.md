<!-- 원문: https://docs.astral.sh/ruff/rules/await-outside-async/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# await-outside-async (PLE1142)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.150">v0.0.150</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27await-outside-async%27%20OR%20PLE1142)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fawait_outside_async.rs#L39" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

`async` 함수 밖에서 `await`를 사용하는지 검사합니다.

## 왜 나쁜가요?

`async` 함수 밖에서 `await`를 사용하는 것은 구문 오류입니다.

## 예제

```python
import asyncio


def foo():
    await asyncio.sleep(1)
```

다음과 같이 고칩니다.

```python
import asyncio


async def foo():
    await asyncio.sleep(1)
```

## 노트북 동작

예외적으로 Jupyter 노트북의 최상위 수준에서는 `await`가 허용됩니다([autoawait] 참고).

## 참고 자료

- [Python 문서: await 표현식](https://docs.python.org/3/reference/expressions.html#await)
- [PEP 492: await 표현식](https://peps.python.org/pep-0492/#await-expression)

[autoawait]: https://ipython.readthedocs.io/en/stable/interactive/autoawait.html
