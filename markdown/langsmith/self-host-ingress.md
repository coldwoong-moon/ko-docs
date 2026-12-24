<!-- 원문: https://docs.langchain.com/langsmith/self-host-ingress | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 설치용 인그레스 만들기(Kubernetes)

기본적으로 LangSmith는 `langsmith-frontend`에 LoadBalancer 서비스를 프로비저닝합니다. 클라우드 제공자에 따라 서비스에 공용 IP 주소가 할당될 수 있습니다. 사용자 지정 도메인을 사용하거나 LangSmith 설치로 가는 트래픽 라우팅을 더 세밀하게 제어하려면 Ingress, Gateway API 또는 Istio Gateway를 구성할 수 있습니다.

## 요구 사항

* 기존 Kubernetes 클러스터
* Kubernetes 클러스터에 설치된 다음 중 하나:

    * 인그레스 컨트롤러(표준 Ingress용)
    * Gateway API CRD와 Gateway 리소스(Gateway API용)
    * Istio(Istio Gateway용)

## 매개변수

인그레스를 구성하려면 LangSmith 설치에 특정 매개변수를 제공해야 할 수 있습니다. 또한 `langsmith-frontend` 서비스를 ClusterIP 서비스로 변환해야 합니다.

* *Hostname(선택 사항)*: LangSmith 설치에 사용할 호스트 이름. 예: `"langsmith.example.com"`. 비워 두면 인그레스가 모든 트래픽을 LangSmith 설치로 보냅니다.

* *BasePath(선택 사항)*: LangSmith를 URL basePath 아래에서 제공하려면 여기에 지정합니다. 예를 들어 `"langsmith"`를 추가하면 `"example.hostname.com/langsmith"`에서 애플리케이션이 제공됩니다. UI 경로와 API 엔드포인트 모두에 적용됩니다.

* *IngressClassName(선택 사항)*: 사용할 Ingress 클래스의 이름. 설정하지 않으면 기본 Ingress 클래스를 사용합니다.

* *Annotations(선택 사항)*: Ingress에 추가할 어노테이션. AWS 같은 일부 제공자는 TLS 종료 등을 제어하는 데 어노테이션을 사용할 수 있습니다.

    예를 들어 AWS ALB Ingress Controller를 사용할 때 다음 어노테이션을 추가해 ACM 인증서를 Ingress에 연결할 수 있습니다.

    ```yaml
    annotations:
      alb.ingress.kubernetes.io/certificate-arn: "<your-certificate-arn>"
    ```

* *Labels(선택 사항)*: Ingress에 추가할 레이블.

* *TLS(선택 사항)*: LangSmith를 HTTPS로 제공하려면 여기에 TLS 구성을 추가할 수 있습니다(많은 Ingress 컨트롤러에는 TLS를 제어하는 다른 방법이 있으므로 필요하지 않은 경우가 많습니다). TLS 구성의 배열이어야 하며, 각 TLS 구성에는 다음 필드가 있어야 합니다.

    * hosts: 인증서가 유효해야 하는 호스트의 배열. 예: \["langsmith.example.com"]

    * secretName: 인증서와 개인 키가 들어 있는 Kubernetes 시크릿의 이름. 이 시크릿에는 다음 키가 있어야 합니다.

        * tls.crt: 인증서
        * tls.key: 개인 키

    * 자세한 내용은 [TLS 시크릿 만들기](https://kubernetes.io/docs/concepts/services-networking/ingress/#tls)를 참고하세요.

## 구성

LangSmith 인스턴스가 세 가지 라우팅 옵션인 표준 Ingress, Gateway API, Istio Gateway 중 하나를 사용하도록 구성할 수 있습니다. 인프라에 가장 잘 맞는 옵션을 고르세요.

### 옵션 1: 표준 인그레스

이러한 매개변수가 준비되면 LangSmith 인스턴스가 Ingress를 사용하도록 구성할 수 있습니다. LangSmith Helm 차트 설치의 `config.yaml` 파일을 수정하면 됩니다.

```yaml
config:
  hostname: "" # Main domain for LangSmith
  basePath: "" # If you want to serve langsmith under a URL base path (e.g., /langsmith)
ingress:
  enabled: true
  hostname: "" # Deprecated: Use config.hostname instead after v0.12.0
  subdomain: "" # Deprecated: Use config.hostname instead after v0.12.0
  ingressClassName: "" # If not set, the default ingress class will be used
  annotations: {} # Add annotations here if needed
  labels: {} # Add labels here if needed
  tls: [] # Add TLS configuration here if needed
frontend:
  service:
    type: ClusterIP
```

구성한 뒤에는 LangSmith 설치를 업데이트해야 합니다. 모두 올바르게 구성되었다면 이제 Ingress를 통해 LangSmith 인스턴스에 접근할 수 있습니다. 다음을 실행해 Ingress 상태를 확인할 수 있습니다.

```bash
kubectl get ingress
```

출력에 다음과 같은 내용이 보여야 합니다.

```
NAME                         CLASS   HOSTS    ADDRESS          PORTS     AGE
langsmith-ingress            nginx   <host>   35.227.243.203   80, 443   95d
```

!!! warning

    DNS가 자동으로 설정되지 않는다면 DNS 제공자에 IP 주소를 수동으로 추가해야 합니다.

### 옵션 2: Gateway API

!!! note

    Gateway API 지원은 LangSmith v0.12.0부터 사용할 수 있습니다

클러스터에서 [Kubernetes Gateway API](https://gateway-api.sigs.k8s.io/)를 사용하면 LangSmith가 HTTPRoute 리소스를 프로비저닝하도록 구성할 수 있습니다. 그러면 LangSmith용 HTTPRoute 하나와 [에이전트 배포](deploy-overview.md)마다 HTTPRoute 하나가 만들어집니다.

#### 매개변수

* *name(필수)*: 참조할 Gateway 리소스의 이름
* *namespace(필수)*: Gateway 리소스가 있는 네임스페이스
* *hostname(선택 사항)*: LangSmith 설치에 사용할 호스트 이름. 예: `"langsmith.example.com"`
* *basePath(선택 사항)*: LangSmith를 기본 경로 아래에서 제공하려면 여기에 지정합니다. 예: "example.com/langsmith"
* *sectionName(선택 사항)*: 사용할 Gateway의 특정 리스너 섹션 이름
* *annotations(선택 사항)*: HTTPRoute 리소스에 추가할 어노테이션
* *labels(선택 사항)*: HTTPRoute 리소스에 추가할 레이블

#### 구성

```yaml
config:
  hostname: "" # Main domain for LangSmith
  basePath: "" # If you want to serve langsmith under a base path. E.g "example.com/langsmith"
gateway:
  enabled: true
  name: "my-gateway" # Name of your Gateway resource
  namespace: "gateway-system" # Namespace of your Gateway resource
  sectionName: "" # Optional: specific listener section name
  annotations: {} # Add annotations here if needed
  labels: {} # Add labels here if needed
frontend:
  service:
    type: ClusterIP
```

구성한 뒤 HTTPRoute 상태를 확인할 수 있습니다.

```bash
kubectl get httproute
```

### 옵션 3: Istio Gateway

!!! note

    Istio Gateway 지원은 LangSmith v0.12.0부터 사용할 수 있습니다

클러스터에서 [Istio](https://istio.io/)를 사용하면 LangSmith가 VirtualService 리소스를 프로비저닝하도록 구성할 수 있습니다. 그러면 LangSmith용 VirtualService 하나와 [에이전트 배포](deploy-overview.md)마다 VirtualService 하나가 만들어집니다.

#### 매개변수

* *name(선택 사항)*: 참조할 Istio Gateway 리소스의 이름. 기본값은 `"istio-gateway"`
* *namespace(선택 사항)*: Istio Gateway 리소스가 있는 네임스페이스. 기본값은 `"istio-system"`
* *hostname(선택 사항)*: LangSmith 설치에 사용할 호스트 이름. 예: `"langsmith.example.com"`
* *basePath(선택 사항)*: LangSmith를 기본 경로 아래에서 제공하려면 여기에 지정합니다. 예: "example.com/langsmith"
* *annotations(선택 사항)*: VirtualService 리소스에 추가할 어노테이션
* *labels(선택 사항)*: VirtualService 리소스에 추가할 레이블

#### 구성

```yaml
config:
  hostname: "" # Main domain for LangSmith
  basePath: "" # If you want to serve langsmith on a separate basePath. E.g "example.com/langsmith"
istioGateway:
  enabled: true
  name: "istio-gateway" # Name of your Istio Gateway resource
  namespace: "istio-system" # Namespace of your Istio Gateway resource
  annotations: {} # Add annotations here if needed
  labels: {} # Add labels here if needed
frontend:
  service:
    type: ClusterIP
```

구성한 뒤 VirtualService 상태를 확인할 수 있습니다.

```bash
kubectl get virtualservice
```
