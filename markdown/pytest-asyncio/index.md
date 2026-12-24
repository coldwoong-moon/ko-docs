<!-- 원문: https://pytest-asyncio.readthedocs.io/en/stable/index.html | pytest-asyncio 1.5.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# pytest-asyncio에 오신 것을 환영합니다!

pytest-asyncio는 [pytest](https://docs.pytest.org/en/latest/contents.html) 플러그인입니다. [asyncio](https://docs.python.org/3/library/asyncio.html) 라이브러리를 사용하는 코드를 쉽게 테스트할 수 있게 해 줍니다.

구체적으로 pytest-asyncio는 코루틴을 테스트 함수로 사용할 수 있게 지원합니다. 따라서 테스트 안에서 코드를 *await*할 수 있습니다. 예를 들어 다음 코드는 pytest가 테스트 항목으로 실행합니다.

```python
@pytest.mark.asyncio
async def test_some_asyncio_code():
    res = await library.do_something()
    assert b"expected result" == res
```

표준 [unittest](https://docs.python.org/3/library/unittest.html) 라이브러리를 상속한 테스트 클래스는 지원하지 않습니다. 이 경우 [unittest.IsolatedAsyncioTestCase](https://docs.python.org/3/library/unittest.html#unittest.IsolatedAsyncioTestCase)나 [asynctest](https://asynctest.readthedocs.io/en/latest) 같은 비동기 프레임워크를 사용하는 것이 좋습니다.

pytest-asyncio는 [Apache License 2.0](https://github.com/pytest-dev/pytest-asyncio/blob/main/LICENSE)에 따라 제공됩니다.
