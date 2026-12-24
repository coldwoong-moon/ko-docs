<!-- 원문: https://starlette.dev/threadpool/ | Starlette 1.11.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 스레드 풀

Starlette은 이벤트 루프를 막지 않기 위해 여러 상황에서 스레드 풀을 사용합니다.

- `async def` 대신 `def`로 동기 엔드포인트를 만들 때
- [`FileResponse`](responses.md#fileresponse)로 파일을 제공할 때
- [`UploadFile`](requests.md#request-files)로 파일 업로드를 처리할 때
- [`BackgroundTask`](background.md)로 동기 백그라운드 작업을 실행할 때
- 그리고 문서화되지 않았을 수 있는 그 밖의 상황들...

Starlette은 이벤트 루프를 막지 않도록 여러분의 코드를 스레드 풀에서 실행합니다.
이는 여러분이 만든 엔드포인트 함수와 백그라운드 작업뿐 아니라 Starlette의 내부 코드에도 적용됩니다.

더 정확히 말하면, Starlette은 동기 코드를 실행하는 데 `anyio.to_thread.run_sync`를 사용합니다.

## 동시성 제한

기본 스레드 풀의 크기는 40 *토큰*에 불과합니다. 즉 동시에 40개의 스레드만 실행할 수 있습니다.
이 제한은 다른 라이브러리와 공유됩니다. 예를 들어 FastAPI도 동기 의존성을 실행하는 데 `anyio`를 사용하며, 이 역시 스레드 용량을 소비합니다.

더 많은 스레드를 실행해야 한다면 *토큰* 수를 늘릴 수 있습니다.

```py
import anyio.to_thread

limiter = anyio.to_thread.current_default_thread_limiter()
limiter.total_tokens = 100
```

위 코드는 *토큰* 수를 100으로 늘립니다.

스레드 수를 늘리면 성능과 메모리에 영향을 줄 수 있으므로 주의하세요.
