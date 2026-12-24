<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/pipeline_webserver | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 웹 서버 추론

웹 서버는 요청을 기다리다가 들어오는 대로 처리하는 시스템입니다. ([데이터세트를 순회하는](pipeline_tutorial.md#large-datasets) 방법과 비슷하게) 이터레이터를 사용해 들어오는 각 요청을 처리할 수 있으므로, [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)을 웹 서버의 추론 엔진으로 사용할 수 있습니다.

하지만 웹 서버와 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)은 근본적으로 다르므로, 둘을 함께 사용하는 설계에는 고유한 점이 있습니다. 웹 서버는 여러 요청을 동시에 처리하기 위해 다중화되어 있습니다(멀티스레드, 비동기 등). 반면 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)과 그 기반 모델은 메모리를 많이 사용하므로 병렬 처리를 위해 설계되지 않았습니다. 실행 중이거나 계산 집약적인 작업을 할 때는 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)에 사용 가능한 모든 자원을 제공하는 것이 가장 좋습니다.

이 가이드에서는 요청을 받고 보내는 가벼운 부하는 웹 서버가 처리하고, [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)을 실행하는 무거운 부하는 단일 스레드가 처리하게 해 이 차이를 해결하는 방법을 보여 줍니다.

## 서버 만들기

[Starlette](https://starlette.dev/)은 웹 서버를 만들기 위한 가벼운 프레임워크입니다. 원하는 다른 프레임워크를 사용할 수 있지만 아래 코드를 일부 바꿔야 할 수 있습니다.

시작하기 전에 Starlette과 [uvicorn](https://uvicorn.dev/)이 설치되어 있는지 확인하세요.

```py
!pip install starlette uvicorn
```

이제 `server.py` 파일에 간단한 웹 서버를 만들 수 있습니다. 핵심은 불필요한 사본이 메모리를 차지하지 않도록 모델을 **한 번만** 불러오는 것입니다.

마스킹된 토큰 `[MASK]`를 채우는 파이프라인을 만듭니다.

```py
from starlette.applications import Starlette
from starlette.responses import JSONResponse
from starlette.routing import Route
from transformers import pipeline
from contextlib import asynccontextmanager
import asyncio

async def homepage(request):
    payload = await request.body()
    string = payload.decode("utf-8")
    response_q = asyncio.Queue()
    await request.app.model_queue.put((string, response_q))
    output = await response_q.get()
    return JSONResponse(output)

async def server_loop(q):
    pipe = pipeline(task="fill-mask",model="google-bert/bert-base-uncased")
    while True:
        (string, response_q) = await q.get()
        out = pipe(string)
        await response_q.put(out)

@asynccontextmanager
async def lifespan(app):
    q = asyncio.Queue()
    app.model_queue = q
    task = asyncio.create_task(server_loop(q))
    yield
    task.cancel()

app = Starlette(
    routes=[
        Route("/", homepage, methods=["POST"]),
    ],
    lifespan=lifespan,
)
```

다음 명령으로 서버를 시작합니다.

```bash
uvicorn server:app
```

POST 요청으로 서버에 쿼리합니다.

```bash
curl -X POST -d "Paris is the [MASK] of France." http://localhost:8000/
```

아래와 같은 출력이 반환되어야 합니다.

```bash
[{'score': 0.9969332218170166,
  'token': 3007,
  'token_str': 'capital',
  'sequence': 'paris is the capital of france.'},
 {'score': 0.0005914849461987615,
  'token': 2540,
  'token_str': 'heart',
  'sequence': 'paris is the heart of france.'},
 {'score': 0.00043787318281829357,
  'token': 2415,
  'token_str': 'center',
  'sequence': 'paris is the center of france.'},
 {'score': 0.0003378340043127537,
  'token': 2803,
  'token_str': 'centre',
  'sequence': 'paris is the centre of france.'},
 {'score': 0.00026995912776328623,
  'token': 2103,
  'token_str': 'city',
  'sequence': 'paris is the city of france.'}]
```

## 요청을 큐에 넣기

서버의 큐 메커니즘은 동적 배치 같은 흥미로운 애플리케이션에 사용할 수 있습니다. 동적 배치는 먼저 여러 요청을 모은 다음 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)으로 처리합니다.

아래 예제는 성능보다 가독성을 위해 의사 코드로 작성되었습니다. 특히 다음과 같은 점을 알 수 있습니다.

1. 배치 크기 제한이 없습니다.
2. 큐에서 가져올 때마다 시간 제한이 초기화되므로, 요청을 처리하기 전에 `timeout` 값보다 훨씬 오래 기다릴 수 있습니다. 첫 번째 추론 요청도 그만큼 지연됩니다. 웹 서버는 큐가 비어 있어도 항상 1ms를 기다리는데, 그 시간에 추론을 시작할 수 있으므로 비효율적입니다. 하지만 배치 처리가 사용 사례에 필수적이라면 합리적일 수 있습니다.

     아래와 같이 가져올 때마다 초기화하는 대신 1ms 마감 시한을 하나만 두는 편이 더 낫습니다.

```py
async def server_loop(q):
    pipe = pipeline(task="fill-mask", model="google-bert/bert-base-uncased")
    while True:
        (string, rq) = await q.get()
        strings = []
        queues = []
        strings.append(string)
        queues.append(rq)
        while True:
            try:
                (string, rq) = await asyncio.wait_for(q.get(), timeout=1)
            except asyncio.exceptions.TimeoutError:
                break
            strings.append(string)
            queues.append(rq)
        outs = pipe(strings, batch_size=len(strings))
        for rq, out in zip(queues, outs):
            await rq.put(out)
```

## 오류 확인하기

프로덕션에서는 많은 것이 잘못될 수 있습니다. 메모리나 저장 공간이 부족하거나, 모델을 불러오지 못하거나, 모델 설정이나 쿼리가 잘못되는 등 다양한 문제가 생길 수 있습니다.

`try...except` 문을 추가하면 디버깅을 위해 이런 오류를 사용자에게 반환하는 데 도움이 됩니다. 공개하면 안 되는 정보가 있다면 보안 위험이 될 수 있다는 점에 유의하세요.

## 회로 차단

서버에 과부하가 걸리면 사용자를 무한정 기다리게 하는 대신 503이나 504 오류를 반환하세요.

큐가 하나뿐이므로 이런 오류 유형을 구현하기는 비교적 간단합니다. 큐 크기를 확인해 부하로 서버에 장애가 생기기 전에 언제부터 오류를 반환할지 결정하세요.

## 메인 스레드 블로킹

PyTorch는 비동기를 인식하지 않으므로 계산이 메인 스레드의 실행을 막습니다.

따라서 PyTorch를 별도의 스레드나 프로세스에서 실행하는 것이 좋습니다. 단일 요청의 추론이 특히 길면(1초 초과) 더욱 중요합니다. 추론 중에 들어온 모든 쿼리가 오류를 받는 데만도 1초를 기다려야 하기 때문입니다.

## 동적 배치

동적 배치는 알맞은 환경에서 사용하면 매우 효과적일 수 있지만, 한 번에 요청을 1개만 전달한다면 필요하지 않습니다(자세한 내용은 [배치 추론](pipeline_tutorial.md#batch-inference) 참고).
