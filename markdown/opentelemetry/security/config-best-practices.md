<!-- 원문: https://opentelemetry.io/docs/security/config-best-practices/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 컬렉터 구성 모범 사례

오픈텔레메트리(OTel) 컬렉터를 구성할 때는 컬렉터 인스턴스를 더 안전하게 보호하기 위해 다음 모범 사례를 고려한다.

## 안전한 구성 만들기 {#안전한-구성-만들기}

컬렉터의 구성과 파이프라인을 보호하려면 다음 지침을 따른다.

### 구성을 안전하게 저장하기 {#구성을-안전하게-저장하기}

컬렉터의 구성에는 다음과 같은 민감한 정보가 포함될 수 있다.

- API 토큰 같은 인증 정보.
- 개인 키를 포함한 TLS 인증서.

민감한 정보는 암호화된 파일 시스템이나 시크릿 저장소 등에 안전하게 저장해야 한다. 컬렉터는 [환경 변수 확장](../collector/configuration.md#environment-variables)을 지원하므로 환경 변수를 사용해 민감한 데이터와 민감하지 않은 데이터를 처리할 수 있다.

### 암호화와 인증 사용하기 {#암호화와-인증-사용하기}

OTel 컬렉터 구성에는 암호화와 인증이 포함되어야 한다.

- 통신 암호화는 [인증서 구성하기](../collector/configuration.md#setting-up-certificates)를 참고한다.
- 인증에는 [인증](../collector/configuration.md#authentication)에 설명된 대로 OTel 컬렉터의 인증 메커니즘을 사용한다.

### 컴포넌트 수 최소화하기 {#컴포넌트-수-최소화하기}

컬렉터 구성의 컴포넌트를 필요한 것으로만 제한하는 것을 권장한다. 사용하는 컴포넌트 수를 최소화하면 노출되는 공격 표면이 최소화된다.

- [오픈텔레메트리 컬렉터 빌더(`ocb`)](../collector/extend/ocb.md)를 사용해 필요한 컴포넌트만 사용하는 컬렉터 배포판을 만든다.
- 사용하지 않는 컴포넌트는 구성에서 제거한다.

### 신중하게 구성하기 {#신중하게-구성하기}

일부 컴포넌트는 컬렉터 파이프라인의 보안 위험을 높일 수 있다.

- 리시버, 익스포터, 기타 컴포넌트는 보안 채널을 통해 네트워크 연결을 맺어야 하며, 인증도 적용할 수 있다.
- 리시버와 익스포터는 구성 매개변수를 통해 버퍼, 큐, 페이로드, 워커 설정을 노출할 수 있다. 이러한 설정을 사용할 수 있다면 기본 구성 값을 수정하기 전에 주의해야 한다. 이 값을 잘못 설정하면 오픈텔레메트리 컬렉터가 추가적인 공격 벡터에 노출될 수 있다.

## 권한을 신중하게 설정하기 {#권한을-신중하게-설정하기}

컬렉터를 root 사용자로 실행하지 않는다. 다만 일부 컴포넌트에는 특별한 권한이 필요할 수 있다. 그러한 경우 최소 권한 원칙을 따르고, 컴포넌트가 작업을 수행하는 데 필요한 접근 권한만 갖도록 한다.

### 옵저버 {#옵저버}

옵저버는 확장으로 구현된다. 확장은 컬렉터의 주요 기능 위에 기능을 추가하는 컴포넌트 타입이다. 확장은 텔레메트리에 직접 접근할 필요가 없고 파이프라인의 일부도 아니지만, 특별한 권한이 필요한 경우 여전히 보안 위험을 초래할 수 있다.

옵저버는 [리시버 크리에이터](https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/receivercreator/README.md)를 대신해 쿠버네티스 파드, Docker 컨테이너, 로컬 수신 대기 포트 같은 네트워크 엔드포인트를 찾는다. 서비스를 찾으려면 옵저버에 더 큰 접근 권한이 필요할 수 있다. 예를 들어 `k8s_observer`는 쿠버네티스에서 [역할 기반 접근 제어(RBAC) 권한](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/extension/observer/k8sobserver#setting-up-rbac-permissions)이 필요하다.

## 특정 보안 위험 관리하기 {#특정-보안-위험-관리하기}

다음 보안 위협을 차단하도록 컬렉터를 구성한다.

### 서비스 거부 공격으로부터 보호하기 {#서비스-거부-공격으로부터-보호하기}

서버 역할을 하는 리시버와 확장의 경우, 권한이 있는 사용자로 연결을 제한하는 주소에 이러한 컴포넌트의 엔드포인트를 바인딩하면 컬렉터가 공용 인터넷이나 필요 이상으로 넓은 네트워크에 노출되는 것을 막을 수 있다. 항상 `0.0.0.0` 대신 파드의 IP나 `localhost` 같은 특정 인터페이스를 사용하도록 한다. 자세한 내용은 [CWE-1327: 제한되지 않은 IP 주소에 바인딩](https://cwe.mitre.org/data/definitions/1327.html)을 참고한다.

컬렉터 v0.110.0부터 컬렉터 컴포넌트에 있는 모든 서버의 기본 호스트는 `localhost`이다. 이전 버전의 컬렉터에서는 `component.UseLocalHostAsDefaultHost` [기능 게이트](https://github.com/open-telemetry/opentelemetry-collector/tree/main/featuregate)를 활성화해 모든 컴포넌트의 기본 엔드포인트를 `0.0.0.0`에서 `localhost`로 변경한다.

DNS 설정 때문에 `localhost`가 다른 IP로 해석되면 루프백 IP를 명시적으로 사용한다. IPv4에는 `127.0.0.1`, IPv6에는 `::1`을 사용한다. 예를 들어 gRPC 포트를 사용하는 IPv4 구성은 다음과 같다.

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 127.0.0.1:4317
```

IPv6 환경에서는 두 프로토콜 버전을 모두 사용하는 듀얼 스택 환경과 애플리케이션에서 네트워크가 제대로 작동하도록 시스템이 IPv4와 IPv6 루프백 주소를 모두 지원하는지 확인한다.

Docker나 쿠버네티스처럼 네트워킹 구성이 표준과 다른 환경에서 작업하는 경우 `localhost`가 예상대로 작동하지 않을 수 있다. 다음 예시는 OTLP 리시버 gRPC 엔드포인트의 구성을 보여 준다. 다른 컬렉터 컴포넌트에도 비슷한 구성이 필요할 수 있다.

#### Docker {#docker}

올바른 주소에 바인딩하면 Docker에서 컬렉터를 실행할 수 있다. 다음은 Docker에서 OTLP 익스포터를 위한 `config.yaml` 구성 파일이다.

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: my-hostname:4317 # Use the same hostname from your docker run command
```

`docker run` 명령에서 `--hostname` 인수를 사용해 컬렉터를 `my-hostname` 주소에 바인딩한다. 해당 Docker 네트워크 외부에서는(예: 호스트에서 실행되는 일반 프로그램에서) `127.0.0.1:4567`에 연결해 컬렉터에 접근할 수 있다. 다음은 `docker run` 명령의 예이다.

```shell
docker run --hostname my-hostname --name container-name -p 127.0.0.1:4567:4317 otel/opentelemetry-collector:0.167.0
```

#### Docker Compose {#docker-compose}

일반 Docker와 마찬가지로 올바른 주소에 바인딩하면 Docker에서 컬렉터를 실행할 수 있다.

Docker `compose.yaml` 파일은 다음과 같다.

```yaml
services:
  otel-collector:
    image: otel/opentelemetry-collector-contrib:0.167.0
    ports:
      - '4567:4317'
```

컬렉터 `config.yaml` 파일은 다음과 같다.

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: otel-collector:4317 # Use the service name from your Docker compose file
```

같은 네트워크에서 실행되는 다른 Docker 컨테이너에서는 `otel-collector:4317`에 연결해 이 컬렉터에 연결할 수 있다. 해당 Docker 네트워크 외부에서는(예: 호스트에서 실행되는 일반 프로그램에서) `127.0.0.1:4567`에 연결해 컬렉터에 접근할 수 있다.

#### 쿠버네티스 {#쿠버네티스}

컬렉터를 `DaemonSet`으로 실행하는 경우 다음과 같은 구성을 사용할 수 있다.

```yaml
apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: collector
spec:
  selector:
    matchLabels:
      name: collector
  template:
    metadata:
      labels:
        name: collector
    spec:
      containers:
        - name: collector
          image: otel/opentelemetry-collector:0.167.0
          ports:
            - containerPort: 4317
              hostPort: 4317
              protocol: TCP
              name: otlp-grpc
            - containerPort: 4318
              hostPort: 4318
              protocol: TCP
              name: otlp-http
          env:
            - name: MY_POD_IP
              valueFrom:
                fieldRef:
                  fieldPath: status.podIP
```

이 예시에서는 [쿠버네티스 Downward API](https://kubernetes.io/docs/concepts/workloads/pods/downward-api/)를 사용해 자신의 파드 IP를 얻은 다음 해당 네트워크 인터페이스에 바인딩한다. 그런 다음 `hostPort` 옵션을 사용해 컬렉터가 호스트에 노출되도록 한다. 컬렉터의 구성은 다음과 같아야 한다.

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: ${env:MY_POD_IP}:4317
      http:
        endpoint: ${env:MY_POD_IP}:4318
```

노드의 모든 파드에서 `${MY_HOST_IP}:4317`에 접근해 gRPC를 통한 OTLP를, `${MY_HOST_IP}:4318`에 접근해 HTTP를 통한 OTLP를 이 컬렉터로 보낼 수 있다. 여기서 `MY_HOST_IP`는 노드의 IP 주소이다. 이 IP는 Downward API에서 얻을 수 있다.

```yaml
env:
  - name: MY_HOST_IP
    valueFrom:
      fieldRef:
        fieldPath: status.hostIP
```

### 민감한 데이터 제거하기 {#민감한-데이터-제거하기}

[프로세서](../collector/configuration.md#processors)는 리시버와 익스포터 사이에 위치하는 컬렉터 컴포넌트이다. 텔레메트리가 분석되기 전에 이를 처리하는 역할을 한다. 오픈텔레메트리 컬렉터의 `redaction` 프로세서를 사용하면 백엔드로 내보내기 전에 민감한 데이터를 난독화하거나 제거할 수 있다.

[`redaction` 프로세서](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/redactionprocessor)는 허용된 속성 목록과 일치하지 않는 스팬, 로그, 메트릭 데이터 포인트 속성을 삭제한다. 또한 차단된 값 목록과 일치하는 속성 값을 마스킹한다. 허용 목록에 없는 속성은 값 검사가 이루어지기 전에 제거된다.

예를 들어 다음은 신용 카드 번호가 포함된 값을 마스킹하는 구성이다.

```yaml
processors:
  redaction:
    allow_all_keys: false
    allowed_keys:
      - description
      - group
      - id
      - name
    ignored_keys:
      - safe_attribute
    blocked_values: # Regular expressions for blocking values of allowed span attributes
      - '4[0-9]{12}(?:[0-9]{3})?' # Visa credit card number
      - '(5[1-5][0-9]{14})' # MasterCard number
    summary: debug
```

컬렉터 구성에 `redaction` 프로세서를 추가하는 방법은 [문서](https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/redactionprocessor)를 참고한다.

### 리소스 사용률 보호하기 {#리소스-사용률-보호하기}

[호스팅 인프라](hosting-best-practices.md)에 리소스 사용률 보호 조치를 구현한 후에는 오픈텔레메트리 컬렉터 구성에도 다음 보호 조치를 추가하는 것을 고려한다.

텔레메트리를 배치로 묶고 컬렉터가 사용할 수 있는 메모리를 제한하면 메모리 부족 오류와 사용량 급증을 방지할 수 있다. 큐 크기를 조정해 데이터 손실을 피하면서 메모리 사용량을 관리하는 방식으로 트래픽 급증을 처리할 수도 있다. 예를 들어 [`exporterhelper`](https://github.com/open-telemetry/opentelemetry-collector/blob/main/exporter/exporterhelper/README.md)를 사용해 `otlp` 익스포터의 큐 크기를 관리한다.

```yaml
exporters:
  otlp:
    endpoint: <ENDPOINT>
    sending_queue:
      queue_size: 800
```

원하지 않는 텔레메트리를 필터링하는 것도 컬렉터의 리소스를 보호하는 방법이다. 필터링은 컬렉터 인스턴스를 보호할 뿐 아니라 백엔드의 부하도 줄인다. [`filter` 프로세서](../collector/transforming-telemetry.md#basic-filtering)를 사용하면 필요하지 않은 로그, 메트릭, 스팬을 삭제할 수 있다. 예를 들어 다음은 HTTP가 아닌 스팬을 삭제하는 구성이다.

```yaml
processors:
  filter:
    error_mode: ignore
    traces:
      span:
        - attributes["http.request.method"] == nil
```

컴포넌트에 적절한 타임아웃과 재시도 제한을 구성할 수도 있다. 이러한 제한은 컬렉터가 메모리에 너무 많은 데이터를 쌓지 않고 장애를 처리할 수 있게 해야 한다. 자세한 내용은 [`exporterhelper` 문서](https://github.com/open-telemetry/opentelemetry-collector/blob/main/exporter/exporterhelper/README.md)를 참고한다.

마지막으로, 익스포터에 압축을 사용해 데이터 전송 크기를 줄이고 네트워크와 CPU 리소스를 절약하는 것을 고려한다. 기본적으로 [`otlp` 익스포터](https://github.com/open-telemetry/opentelemetry-collector/tree/main/exporter/otlpexporter)는 `gzip` 압축을 사용한다.
