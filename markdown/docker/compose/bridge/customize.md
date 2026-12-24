<!-- 원문: https://docs.docker.com/compose/bridge/customize/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Compose Bridge 사용자 지정하기

**요구 사항:** Docker Desktop 4.43.0 이상

Compose Bridge가 Docker Compose 파일을 플랫폼별 형식으로 변환하는 방식을 사용자 지정할 수 있습니다.

이 페이지에서는 Compose Bridge가 템플릿을 사용해 Kubernetes 매니페스트를 생성하는 방식, 특정 요구 사항과 필요에 맞게 이 템플릿을 사용자 지정하는 방법, 자체 변환을 만드는 방법을 설명합니다.

## 동작 방식

Compose Bridge는 변환을 사용해 Compose 모델을 다른 형식으로 바꿀 수 있게 합니다.

변환은 완전히 해석된 Compose 모델을 `/in/compose.yaml`로 받아 `/out` 아래에 어떤 대상 형식의 파일이든 만들 수 있는 Docker 이미지로 패키징됩니다.

Compose Bridge에는 Go 템플릿을 사용하는 기본 Kubernetes 변환이 포함되어 있으며, 템플릿을 바꾸거나 확장해 사용자 지정할 수 있습니다.

### 템플릿 문법

Compose Bridge는 템플릿을 사용해 Compose 구성 파일을 Kubernetes 매니페스트로 변환합니다. 템플릿은 [Go 템플릿 문법](https://pkg.go.dev/text/template)을 사용하는 일반 텍스트 파일입니다. 로직과 데이터를 삽입할 수 있으므로 템플릿이 동적이고 Compose 모델에 맞게 조정될 수 있습니다.

템플릿을 실행하면 Kubernetes 매니페스트의 표준 형식인 YAML 파일이 만들어져야 합니다. `---`로 구분하면 여러 파일을 생성할 수 있습니다.

각 YAML 출력 파일은 사용자 지정 헤더 표기로 시작합니다. 예를 들면 다음과 같습니다.

```yaml
#! manifest.yaml
```

다음 예에서 템플릿은 `compose.yaml` 파일에 정의된 서비스를 순회합니다. 각 서비스마다 서비스 이름을 딴 전용 Kubernetes 매니페스트 파일이 지정된 구성과 함께 생성됩니다.

```yaml
{{ range $name, $service := .services }}
---
#! {{ $name }}-manifest.yaml
# Generated code, do not edit
key: value
## ...
{{ end }}
```

### 입력 모델

`docker compose config`를 실행해 입력 모델을 생성할 수 있습니다.

이 표준 YAML 출력은 Compose Bridge 변환의 입력으로 사용됩니다. 템플릿 안에서는 점 표기법으로 `compose.yaml`의 데이터에 접근해 중첩된 데이터 구조를 탐색할 수 있습니다. 예를 들어 서비스의 배포 모드에 접근하려면 `service.deploy.mode`를 사용합니다.

```yaml
# iterate over a yaml sequence
{{ range $name, $service := .services }}
 # access a nested attribute using dot notation
 {{ if eq $service.deploy.mode "global" }}
kind: DaemonSet
 {{ end }}
{{ end }}
```

Compose 모델의 전체 개요는 [Compose 명세 JSON 스키마](https://github.com/compose-spec/compose-go/blob/main/schema/compose-spec.json)에서 확인할 수 있습니다. 이 스키마는 Compose 모델에서 가능한 모든 구성과 데이터 유형을 설명합니다.

### 도우미 함수

Go 템플릿 문법의 일부로 Compose Bridge는 템플릿 안에서 데이터를 효율적으로 조작하도록 설계된 YAML 도우미 함수 집합을 제공합니다.

| 함수        | 설명                                                                                                        |
| ----------- | ----------------------------------------------------------------------------------------------------------- |
| `seconds`   | [기간](../../reference/compose-file/extension.md#specifying-durations)을 정수(초)로 변환합니다. |
| `uppercase` | 문자열을 대문자로 변환합니다. |
| `title`     | 각 단어의 첫 글자를 대문자로 바꿉니다. |
| `safe`      | 문자열을 안전한 식별자로 변환합니다(소문자가 아닌 문자를 `-`로 바꿉니다). |
| `truncate`  | 목록에서 처음 N개의 요소를 제거합니다. |
| `join`      | 구분자를 사용해 목록 요소를 하나의 문자열로 결합합니다. |
| `base64`    | 문자열을 base64로 인코딩합니다(Kubernetes 시크릿에 사용됩니다). |
| `map`       | `“value -> newValue”` 문법으로 값을 매핑합니다. |
| `indent`    | 문자열 내용을 공백 N개만큼 들여씁니다. |
| `helmValue` | Helm 형식의 템플릿 값을 출력합니다. |

다음 예에서 템플릿은 서비스에 상태 확인 간격이 지정되어 있는지 확인하고, `seconds` 함수를 적용해 이 간격을 초로 변환한 다음, 그 값을 `periodSeconds` 속성에 할당합니다.

```yaml
{{ if $service.healthcheck.interval }}
            periodSeconds: {{ $service.healthcheck.interval | seconds }}{{ end }}
{{ end }}
```

## 기본 템플릿 사용자 지정하기

Kubernetes는 다재다능한 플랫폼이므로 Compose 개념을 Kubernetes 자원 정의로 매핑하는 방법이 많습니다. Compose Bridge를 사용하면 다양한 수준의 유연성과 노력으로 자체 인프라 결정과 선호에 맞게 변환을 사용자 지정할 수 있습니다.

### 기본 템플릿 수정하기

기본 변환 `docker/compose-bridge-kubernetes`가 사용하는 템플릿을 추출할 수 있습니다.

```console
$ docker compose bridge transformations create --from docker/compose-bridge-kubernetes my-template
```

템플릿은 템플릿 이름을 딴 디렉터리(이 경우 `my-template`)에 추출됩니다. 다음이 포함됩니다.

- 템플릿을 배포하기 위한 자체 이미지를 만들 수 있는 Dockerfile
- 템플릿 파일이 들어 있는 디렉터리

필요에 따라 템플릿을 편집하거나, [추가](#add-your-own-templates)하거나, 제거합니다.

그런 다음 생성된 Dockerfile을 사용해 변경 사항을 새 변환 이미지로 패키징하고 Compose Bridge에서 사용할 수 있습니다.

```console
$ docker build --tag mycompany/transform --push .
```

자신의 변환을 대체로 사용합니다.

```console
$ docker compose bridge convert --transformations mycompany/transform 
```

#### Model Runner 템플릿

기본 변환에는 LLM을 사용하는 애플리케이션을 위한 템플릿도 포함되어 있습니다.

- `model-runner-deployment.tmpl`: Docker Model Runner의 Kubernetes 배포를 생성합니다. 복제본 수, 이미지 태그, 자원 요청과 제한, GPU 스케줄링 설정, 톨러레이션, 추가 환경 변수를 바꾸려면 사용자 지정하세요.
- `model-runner-service.tmpl`: Docker Model Runner를 노출하는 서비스를 만듭니다. `ClusterIP`, `NodePort`, `LoadBalancer` 유형을 전환하거나, 포트를 조정하거나, 인그레스와 서비스 메시를 위한 애너테이션을 추가하려면 업데이트하세요.
- `model-runner-pvc.tmpl`: 내려받은 모델을 저장하는 데 사용하는 영구 볼륨 클레임을 정의합니다. 스토리지 제공자가 요구하는 스토리지 크기, 스토리지 클래스, 접근 모드, 볼륨 애너테이션을 설정하려면 편집하세요.
- `/overlays/model-runner/kustomization.yaml`: 독립 실행형 Kubernetes 클러스터에 Model Runner를 배포할 때 적용되는 Kustomize 오버레이입니다. 레이블과 애너테이션을 위한 패치를 추가하거나, `NetworkPolicies`를 연결하거나, 추가 매니페스트를 포함하려면 확장하세요.
- `/overlays/desktop/deployment.tmpl`: 클러스터 안의 Model Runner를 축소된 상태로 유지하고 워크로드가 호스트 엔드포인트를 가리키게 하는 Desktop 전용 배포 템플릿입니다. Desktop 엔드포인트를 바꾸거나 호스트 서비스에 의존하는 대신 Desktop에 Model Runner를 배포하려면 조정하세요.

일반적인 사용자 지정 시나리오는 다음과 같습니다.

- `model-runner-deployment.tmpl`에 공급업체별 자원 요청, 제한, 노드 셀렉터를 추가해 GPU 지원을 활성화합니다.
- `model-runner-pvc.tmpl`을 편집해 원하는 크기, 스토리지 클래스, 접근 모드를 설정하고 모델 아티팩트의 스토리지를 늘리거나 조정합니다.
- `model-runner-service.tmpl`에서 서비스 유형을 전환하거나 model-runner 오버레이에 인그레스 애너테이션을 추가해 Model Runner를 클러스터 외부에 노출합니다.
- `/overlays/model-runner/kustomization.yaml`을 통해 레이블, 애너테이션, NetworkPolicies를 추가해 클러스터 정책에 맞춥니다.

자세한 내용은 [Model Runner 사용하기](use-model-runner.md)를 참고하세요.

### 자체 템플릿 추가하기

Compose Bridge의 기본 변환이 관리하지 않는 자원에는 자체 템플릿을 만들 수 있습니다.

`compose.yaml` 모델이 대상 매니페스트를 채우는 데 필요한 모든 구성 속성을 제공하지 않을 수 있습니다. 이런 경우 Compose 사용자 지정 확장을 활용해 애플리케이션을 더 잘 설명하고 특정 플랫폼에 종속되지 않는 변환을 제공할 수 있습니다.

예를 들어 `compose.yaml` 파일의 서비스 정의에 `x-virtual-host` 메타데이터를 추가하면 다음 사용자 지정 속성을 사용해 Ingress 규칙을 만들 수 있습니다.

```yaml
{{ $project := .name }}
#! {{ $name }}-ingress.yaml
# Generated code, do not edit
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: virtual-host-ingress
  namespace: {{ $project }}
spec:
  rules:  
{{ range $name, $service := .services }}
{{ range index $service "x-virtual-host" }}
  - host: ${{ . }}
    http:
      paths:
      - path: "/"
        backend:
          service:
            name: ${{ name }}
            port:
              number: 80  
{{ end }}
{{ end }}
```

Docker 이미지로 패키징하고 나면 Compose 모델을 Kubernetes로 변환할 때 다른 변환과 함께 이 사용자 지정 템플릿을 사용할 수 있습니다.

```console
$ docker compose bridge convert \
    --transformation docker/compose-bridge-kubernetes \
    --transformation mycompany/transform 
```

### 자체 변환 만들기

Compose Bridge 템플릿을 사용하면 최소한의 변경으로 쉽게 사용자 지정할 수 있지만, 크게 변경하거나 기존 변환 도구를 활용하고 싶을 수도 있습니다.

Compose Bridge 변환은 `/in/compose.yaml`에서 Compose 모델을 받아 `/out` 아래에 플랫폼 매니페스트를 만들도록 설계된 Docker 이미지입니다. 이 단순한 규약 덕분에 [Kompose](https://kompose.io/)를 사용하는 대체 변환을 쉽게 묶을 수 있습니다.

```Dockerfile
FROM alpine

# Get kompose from github release page
RUN apk add --no-cache curl
ARG VERSION=1.32.0
RUN ARCH=$(uname -m | sed 's/armv7l/arm/g' | sed 's/aarch64/arm64/g' | sed 's/x86_64/amd64/g') && \
    curl -fsL \
    "https://github.com/kubernetes/kompose/releases/download/v${VERSION}/kompose-linux-${ARCH}" \
    -o /usr/bin/kompose
RUN chmod +x /usr/bin/kompose

CMD ["/usr/bin/kompose", "convert", "-f", "/in/compose.yaml", "--out", "/out"]
```

이 Dockerfile은 Kompose를 묶고, Compose Bridge 변환 규약에 따라 이 도구를 실행하는 명령을 정의합니다.
