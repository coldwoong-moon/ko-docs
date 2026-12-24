<!-- 원문: https://github.com/openai/openai-python/blob/v3.76.1/vertex.md | OpenAI SDK 3.76.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Google Cloud Vertex AI

표준 `OpenAI` 또는 `AsyncOpenAI` 클라이언트를 사용해 Vertex AI로 Responses API 요청을 보낼 수 있습니다. 모델과 기능의 사용 가능 여부는 Google Cloud 배포에 따라 다릅니다.

Google 애플리케이션 기본 자격 증명(Application Default Credentials, ADC)을 사용하려면 선택적 Vertex 의존성을 설치하세요.

```sh
pip install 'openai[vertex]'
```

대상 모델에 접근할 수 있는 Google Cloud 프로젝트에 ADC를 구성한 다음 클라이언트를 만드세요.

```python
from openai import OpenAI
from openai.providers import vertex

client = OpenAI(provider=vertex(project="my-google-project", location="us-east5"))
response = client.responses.create(model="your-enabled-model", input="Hello", store=False)
print(response.output_text)
```

`project`와 `location`을 전달하는 대신 `GOOGLE_CLOUD_PROJECT`와 `GOOGLE_CLOUD_LOCATION`을 설정할 수 있습니다. 해당 프로젝트와 위치에서 활성화된 모델을 사용하세요.

기존 Google 자격 증명을 제공하려면 `vertex()`에 `credentials=`를 전달하세요. 애플리케이션이 토큰 갱신을 관리한다면 대신 `token_provider=`를 전달하세요. 이 콜백은 bearer 토큰을 반환하며 요청을 시도할 때마다 호출됩니다. 이 모드는 `vertex` extra 없이도 동작합니다.

`AsyncOpenAI`에서는 토큰 콜백이 어웨이터블을 반환할 수 있습니다. 이 콜백은 이벤트 루프에서 실행되며 블로킹하면 안 됩니다. 읽기 타임아웃이 콜백의 시간을 제한합니다. 콜백이 그 마감 시간 이후에 끝나면 클라이언트는 Vertex 요청을 보내기 전에 `APITimeoutError`를 발생시킵니다.

Google 인증은 구성된 연결 타임아웃과 읽기 타임아웃을 따로 사용합니다. 다른 요청이 공유 자격 증명을 갱신하기를 기다릴 때는 풀 타임아웃을 사용합니다. 비동기 호출자가 취소하면 인증 대기가 중단되지만, 진행 중인 Google 자격 증명 작업은 작업자 스레드에서 끝까지 실행됩니다.

`base_url=`은 해당 API 루트 전체가 Google 자격 증명을 받아도 된다고 신뢰할 때만 전달하세요. Google 엔드포인트에는 HTTPS가 필요하며 리디렉션은 비활성화됩니다.
