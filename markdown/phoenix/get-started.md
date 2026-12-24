<!-- 원문: https://arize.com/docs/phoenix/get-started | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Phoenix 시작하기

Phoenix를 로컬, 컨테이너, 자체 인프라에서 실행하고 Phoenix가 수신하는 주소를 확인합니다.

Phoenix는 포트 **6006**에서 UI와 OTLP HTTP를, 포트 **4317**에서 OTLP gRPC를 제공합니다. 다음 방법 중 하나로 시작한 다음 [추적 설정하기](get-started/get-started-tracing.md), [실시간 트레이스 평가하기](get-started/get-started-project-evaluators.md), [실험 실행하기](get-started/get-started-experiments.md)를 진행하는 동안 실행 상태로 두세요.

## Phoenix 실행하기

=== "Local"

    Phoenix는 Python 패키지이므로 에이전트가 어떤 언어로 작성되었든 `uvx`로 실행하는 것이 가장 빠릅니다.

    ```bash
    uvx arize-phoenix serve
    ```

    [uv](https://docs.astral.sh/uv/)가 없나요? `pip install arize-phoenix && phoenix serve`도 같은 일을 합니다. 사용자 지정은 [터미널 설정](https://arize.com/docs/phoenix/self-hosting/deployment-options/terminal)을 참고하세요.

    [http://localhost:6006](http://localhost:6006)을 열어 UI를 확인하세요.

=== "Container"

    ```bash
    docker run -p 6006:6006 -p 4317:4317 arizephoenix/phoenix:latest
    ```

    이미지는 [Docker Hub](https://hub.docker.com/r/arizephoenix/phoenix)에 게시됩니다. 볼륨, PostgreSQL, 기타 옵션은 [Docker](https://arize.com/docs/phoenix/self-hosting/deployment-options/docker)를 참고하세요.

=== "Self-host"

    PostgreSQL을 백엔드로 사용해 자체 인프라에서 Phoenix를 실행하면 트레이스가 단일 프로세스를 넘어 유지됩니다. Phoenix를 팀이나 환경 전체에서 공유하게 되면 이 방법을 선택하세요.

    [셀프 호스팅 안내](https://arize.com/docs/phoenix/self-hosting)는 [Kubernetes](https://arize.com/docs/phoenix/self-hosting/deployment-options/kubernetes), [Helm](https://arize.com/docs/phoenix/self-hosting/deployment-options/kubernetes-helm), [Railway](https://arize.com/docs/phoenix/self-hosting/deployment-options/railway), [AWS CloudFormation](https://arize.com/docs/phoenix/self-hosting/deployment-options/aws-with-cloudformation), [Google Cloud Run](https://arize.com/docs/phoenix/self-hosting/deployment-options/google-cloud-run), [Azure](https://arize.com/docs/phoenix/self-hosting/deployment-options/azure), [Render](https://arize.com/docs/phoenix/self-hosting/deployment-options/render)와 함께 인증과 설정을 다룹니다.

## 원격 Phoenix에 연결하기

빠른 시작 문서는 `http://localhost:6006`의 로컬 Phoenix를 가정합니다. 다른 곳에서 실행한다면 [추적 설정하기](get-started/get-started-tracing.md#instrument-openai)의 트레이스 URL을 Phoenix 주소 뒤에 `/v1/traces`를 붙인 값으로 바꾸고, [실험 실행하기](get-started/get-started-experiments.md)를 위해 `PHOENIX_ENDPOINT`를 Phoenix 주소로 설정하세요.

!!! note

    [인증](https://arize.com/docs/phoenix/self-hosting/features/authentication)이 켜진 배포에 연결하나요? 그 배포로 트레이스를 보내세요. 예: `https://phoenix.example.com/v1/traces`. 코드에서 트레이스 URL을 전달하지 않는다면 `PHOENIX_COLLECTOR_ENDPOINT`를 기본 URL인 `https://phoenix.example.com`으로 설정하세요. Phoenix OTel 패키지가 `/v1/traces`를 추가합니다. `PHOENIX_API_KEY`를 배포의 **Settings** 페이지에서 만든 API 키로 설정하세요. 로컬 `phoenix serve`에는 키가 필요하지 않습니다.

## 다음 단계

- [추적 설정하기](get-started/get-started-tracing.md): 고객 지원 에이전트를 직접 또는 코딩 에이전트로 계측하고 첫 트레이스를 Phoenix로 보냅니다.
- [셀프 호스팅](https://arize.com/docs/phoenix/self-hosting): 자체 인프라에 Phoenix를 배포합니다.
