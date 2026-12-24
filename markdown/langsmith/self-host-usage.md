<!-- 원문: https://docs.langchain.com/langsmith/self-host-usage | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 셀프 호스팅 LangSmith 인스턴스와 상호 작용하기

이 가이드는 셀프 호스팅 LangSmith 인스턴스를 사용하는 과정을 안내합니다.

!!! info

    이 가이드는 셀프 호스팅 LangSmith 인스턴스를 이미 배포했다고 가정합니다. 아직 배포하지 않았다면 [Kubernetes 배포 가이드](kubernetes.md)를 참고하세요.

### LangSmith와 함께 사용할 애플리케이션 구성하기

LangSmith에는 허브와 LangSmith 백엔드 모두와 상호 작용하는 단일 API가 있습니다.

1. 인스턴스를 배포하면 `http(s)://<host>`에서 LangSmith UI에 접속할 수 있습니다.
2. LangSmith API는 `http(s)://<host>/api/v1`에서 사용할 수 있습니다
3. LangSmith 컨트롤 플레인은 `http(s)://<host>/api-host`에서 사용할 수 있습니다

인스턴스의 API를 사용하려면 애플리케이션에 다음 환경 변수를 설정해야 합니다.

```bash
LANGSMITH_ENDPOINT=http://<host>/api/v1
LANGSMITH_API_KEY=foo # Set to a legitimate API key if using OAuth
```

LangSmith SDK 클라이언트에서 이 변수를 직접 구성할 수도 있습니다.

```python
import langsmith
langsmith_client = langsmith.Client(
    api_key='<api_key>',
    api_url='http(s)://<host>/api/v1',
)
```

위와 같이 설정하면 코드를 실행하고 셀프 호스팅 인스턴스에서 결과를 볼 수 있습니다. LangSmith 사용법에 익숙해지도록 [*빠른 시작 가이드*](observability-quickstart.md)를 따라 해 보는 것이 좋습니다.

### 자체 서명 인증서

셀프 호스팅 LangSmith 인스턴스에 자체 서명 인증서를 사용하면 문제가 될 수 있습니다. Python은 자체 신뢰 인증서 모음을 함께 제공하는데, 여기에 자체 서명 인증서가 포함되지 않을 수 있기 때문입니다. 이를 해결하려면 `truststore` 같은 것을 사용해 시스템 인증서를 Python 환경에 로드해야 할 수 있습니다.

다음과 같이 할 수 있습니다.

1. pip install truststore(또는 사용하는 패키지 관리자에 따라 이와 비슷한 명령)

그런 다음 아래 코드를 사용해 시스템 인증서를 로드합니다.

```python
import truststore
truststore.inject_into_ssl()
# The rest of your code
import langsmith
langsmith_client = langsmith.Client(
    api_key='<api_key>',
    api_url='http(s)://<host>/api/v1',
)
```

---

## API 레퍼런스

API 레퍼런스에 접근하려면 브라우저에서 `http://<host>/api/docs`로 이동하세요.
