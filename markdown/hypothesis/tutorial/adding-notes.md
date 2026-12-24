<!-- 원문: https://hypothesis.readthedocs.io/en/latest/tutorial/adding-notes.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# 메모 추가하기

테스트가 실패하면 Hypothesis는 보통 다음과 같은 출력을 표시합니다.

```python
Failing test case: test_a_thing(x=1, y="foo")
```

때로는 테스트의 어떤 중간 단계의 출력처럼 실패에 추가 정보를 덧붙이고 싶을 수 있습니다. [`note()`](../reference/api.md#hypothesis.note "hypothesis.note") 함수를 사용하면 이렇게 할 수 있습니다.

```pycon
>>> from hypothesis import given, note, strategies as st
>>> @given(st.lists(st.integers()), st.randoms())
... def test_shuffle_is_noop(ls, r):
...     ls2 = list(ls)
...     r.shuffle(ls2)
...     note(f"Shuffle: {ls2!r}")
...     assert ls == ls2
...
>>> try:
...     test_shuffle_is_noop()
... except AssertionError:
...     print("ls != ls2")
...
Failing test case: test_shuffle_is_noop(ls=[0, 1], r=RandomWithSeed(1))
Shuffle: [1, 0]
ls != ls2
```

[`note()`](../reference/api.md#hypothesis.note "hypothesis.note")는 Hypothesis가 보고하는 [최소 실패 테스트 케이스](../glossary.md#term-minimal-failing-test-case)에 첨부되는 print 문과 같습니다. 또한 [관측 가능성](../reference/integrations.md#observability)에도 보고되며, ([`settings.verbosity`](../reference/api.md#hypothesis.settings.verbosity "hypothesis.settings.verbosity")가 [`Verbosity.verbose`](../reference/api.md#hypothesis.Verbosity.verbose "hypothesis.Verbosity.verbose") 이상으로 설정되어 있으면) 모든 테스트 케이스에 대해 표시됩니다.

참고

[`event()`](../reference/api.md#hypothesis.event "hypothesis.event")는 비슷한 함수로, 전달한 서로 다른 각 값을 보고한 [테스트 케이스](../glossary.md#term-test-case)의 수를 세어 [테스트 통계](../reference/integrations.md#statistics)와 [관측 가능성 보고서](../reference/integrations.md#observability)에 포함하도록 Hypothesis에 알려 줍니다.
