<!-- 원문: https://arize.com/docs/phoenix/self-hosting/deployment-options/kubernetes-helm | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Kubernetes (helm)

Helm으로 Phoenix 배포하기

## 사전 요구 사항

`kubectl`로 접근할 수 있는 동작 중인 Kubernetes 클러스터와 로컬에 설치된 [`helm` 클라이언트](https://helm.sh/docs/intro/install/)가 있어야 합니다.

## 설치

Phoenix Helm 차트는 [Dockerhub](https://hub.docker.com/r/arizephoenix/phoenix-helm)에서 호스팅됩니다. 먼저 차트 URL을 변수에 저장하세요.

```bash
export CHART_URL=oci://registry-1.docker.io/arizephoenix/phoenix-helm
```

Helm 차트의 특정 버전을 설치하는 것이 좋습니다. [Helm 차트 태그](https://hub.docker.com/r/arizephoenix/phoenix-helm/tags)에서 최신 버전(예: `0.1.0`)을 골라 변수에 저장하세요.

```python
export CHART_VERSION=x.x.x  # replace your version here
```

!!! info

    Phoenix 최신 버전을 기본값으로 하는 Helm 차트의 새 패치 버전이 정기적으로 릴리스됩니다.

다음을 실행해 PostgreSQL과 기본 설정으로 Phoenix를 배포할 수 있습니다

```php
helm install phoenix $CHART_URL --version $CHART_VERSION
```

배포 설정을 사용자 지정하려면 원하는 설정을 기술한 `values.yaml` 파일을 만드세요. 예를 들어 다음 파일은 기본 Phoenix 포트를 6006에서 6007로 변경합니다.

```yaml
server:
  port: 6007
```

사용자 지정 설정으로 설치하려면 다음을 실행하세요

```sh
helm install phoenix $CHART_URL --version $CHART_VERSION -f values.yaml
```

설정할 수 있는 값의 전체 목록은 [Dockerhub 저장소 개요](https://hub.docker.com/r/arizephoenix/phoenix-helm)에서 찾을 수 있습니다.

## 업그레이드와 제거

처음 설치한 뒤에는 다음과 같이 업그레이드를 적용할 수 있습니다

```sh
helm upgrade phoenix $CHART_URL --version $CHART_VERSION -f values.yaml
```

Helm 차트는 다음과 같이 제거할 수 있습니다

```sh
helm uninstall phoenix
```

제거하면 PostgreSQL 데이터베이스가 들어 있는 영구 볼륨 클레임을 제외한 모든 Kubernetes 리소스(배포, 서비스, 파드, 인그레스 등)가 제거됩니다.
