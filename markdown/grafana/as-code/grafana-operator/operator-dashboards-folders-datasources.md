<!-- 원문: https://grafana.com/docs/grafana/latest/as-code/grafana-operator/operator-dashboards-folders-datasources/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana Operator로 폴더, 데이터 소스, 대시보드 관리하기

이 가이드는 Grafana Operator로 데이터 소스, 폴더, 대시보드를 관리하는 방법을 보여 줍니다. Kubernetes 사용자 지정 리소스를 사용하여 이러한 리소스를 선언적으로 생성합니다.

## 사전 요구 사항

시작하기 전에 다음을 갖추었는지 확인하세요.

- 기존 Grafana Cloud 스택
- 클러스터에 설치된 Grafana Operator([Grafana Operator 설치](https://grafana.com/docs/grafana-cloud/as-code/grafana-operator/#installing-the-grafana-operator) 참고)

## Grafana Operator 설정하기

Grafana Operator를 사용하면 Grafana 사용자 지정 리소스(CR)로 Grafana 인스턴스에 인증할 수 있습니다.

### Grafana API 토큰 시크릿 생성하기

`grafana-token.yml` 파일에 다음 내용으로 Grafana API 토큰을 시크릿에 저장합니다.

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: grafana-cloud-credentials
  namespace: '<GRAFANA_OPERATOR_NAMESPACE>'
stringData:
  GRAFANA_CLOUD_INSTANCE_TOKEN: '<GRAFANA_API_KEY>'
type: Opaque
```

자리 표시자를 자신의 값으로 바꿉니다.

- _`<GRAFANA_API_KEY>`_: Grafana 인스턴스의 API 키입니다. API 키를 생성하려면 [Grafana API 키 문서](../../administration/service-accounts/migrate-api-keys.md)를 참고하세요.
- _`<GRAFANA_OPERATOR_NAMESPACE>`_: Kubernetes 클러스터에서 `grafana-operator`가 배포된 네임스페이스입니다.

### Grafana 사용자 지정 리소스 설정하기

Grafana Cloud 인스턴스에 대한 연결을 설정합니다. `grafana-cloud.yml` 파일을 생성합니다.

```yaml
apiVersion: grafana.integreatly.org/v1beta1
kind: Grafana
metadata:
  name: '<GRAFANA_CLOUD_STACK_NAME>'
  namespace: '<GRAFANA_OPERATOR_NAMESPACE>'
  labels:
    dashboards: '<GRAFANA_CLOUD_STACK_NAME>'
spec:
  external:
    url: https://<GRAFANA_CLOUD_STACK_NAME>.grafana.net/
    apiKey:
      name: grafana-cloud-credentials
      key: GRAFANA_CLOUD_INSTANCE_TOKEN
```

자리 표시자를 자신의 값으로 바꿉니다.

- _`<GRAFANA_CLOUD_STACK_NAME>`_: Grafana Cloud 스택의 이름입니다.
- _`<GRAFANA_OPERATOR_NAMESPACE>`_: Kubernetes 클러스터에서 `grafana-operator`가 배포된 네임스페이스입니다.

## 데이터 소스 추가하기

!!! note

    이 예제에서는 Prometheus 데이터 소스를 사용합니다. 필수 인수는 선택한 데이터 소스에 따라 다릅니다.

### 데이터 소스 설정 생성하기

데이터 소스 설정이 담긴 새 YAML 파일 `datasource.yml`을 생성하고 저장합니다.

```yaml
apiVersion: grafana.integreatly.org/v1beta1
kind: GrafanaDatasource
metadata:
  name: '<DATA_SOURCE_NAME>'
  namespace: '<GRAFANA_OPERATOR_NAMESPACE>'
spec:
  instanceSelector:
    matchLabels:
      dashboards: '<GRAFANA_CLOUD_STACK_NAME>'
  allowCrossNamespaceImport: true
  datasource:
    access: proxy
    database: prometheus
    jsonData:
      timeInterval: 5s
      tlsSkipVerify: true
    name: '<DATA_SOURCE_NAME>'
    type: prometheus
    url: '<DATA_SOURCE_URL>'
```

자리 표시자를 자신의 값으로 바꿉니다.

- _`<DATA_SOURCE_NAME>`_: Grafana에 추가할 데이터 소스의 이름입니다.
- _`<DATA_SOURCE_URL>`_: 데이터 소스의 URL입니다.
- _`<GRAFANA_CLOUD_STACK_NAME>`_: Grafana Cloud 스택의 이름입니다.
- _`<GRAFANA_OPERATOR_NAMESPACE>`_: Kubernetes 클러스터에서 `grafana-operator`가 배포된 네임스페이스입니다.

### 폴더에 대시보드 추가하기

다음 YAML 정의를 사용하여 Grafana 인스턴스의 사용자 지정 폴더 아래에 간단한 대시보드를 생성합니다. `spec.folder` 필드에 정의된 폴더가 존재하지 않으면 오퍼레이터가 폴더를 생성한 다음 대시보드를 폴더 안에 배치합니다.

대시보드 설정을 준비합니다. `dashboard.yml`에서 대시보드를 정의하고 폴더에 할당합니다.

```yaml
apiVersion: grafana.integreatly.org/v1beta1
kind: GrafanaDashboard
metadata:
  name: '<FOLDER_NAME>'
  namespace: '<GRAFANA_OPERATOR_NAMESPACE>'
spec:
  instanceSelector:
    matchLabels:
      dashboards: '<GRAFANA_CLOUD_STACK_NAME>'
  folder: '<FOLDER_NAME>'
  json: >
    {
      "title": "as-code dashboard",
      "uid" : "ascode"
    }
```

자리 표시자를 자신의 값으로 바꿉니다.

- _`<FOLDER_NAME>`_: 대시보드를 생성할 폴더의 이름입니다.
- _`<GRAFANA_CLOUD_STACK_NAME>`_: Grafana Cloud 스택의 이름입니다.
- _`<GRAFANA_OPERATOR_NAMESPACE>`_: Kubernetes 클러스터에서 `grafana-operator`가 배포된 네임스페이스입니다.

## Kubernetes 매니페스트 적용하기

터미널에서 위의 모든 Kubernetes YAML 정의가 있는 디렉터리로 이동하여 다음 명령을 실행합니다.

모든 설정에 대한 Kubernetes 사용자 지정 리소스를 생성합니다.

```sh
kubectl apply -f grafana-token.yml grafana-cloud.yml datasource.yml dashboard.yml
```

## 설정 검증하기

설정을 적용한 후 다음을 확인합니다.

- 새 데이터 소스가 Grafana에 표시됩니다. 다음 이미지에서는 `InfluxDB`라는 데이터 소스가 생성되었습니다.

    [Image: InfluxDB 데이터 소스](https://grafana.com/static/img/docs/grafana-cloud/terraform/influxdb_datasource_tf.png)

- 새 대시보드와 폴더가 Grafana에 생성되었습니다. 다음 이미지에서는 `InfluxDB Cloud Demos`라는 대시보드가 `Demos` 폴더 안에 생성되었습니다.

    [Image: InfluxDB 대시보드](https://grafana.com/static/img/docs/grafana-cloud/grizzly/grizzly-folder-dashboard-datasource.png)

## 다음 단계

Grafana Operator로 데이터 소스, 폴더, 대시보드를 성공적으로 생성했습니다. 이제 Grafana 리소스가 Kubernetes 사용자 지정 리소스를 통해 선언적으로 관리됩니다.

Grafana 관리에 대해 더 알아보려면 다음을 참고하세요.

- [Grafana Operator 문서](https://grafana.github.io/grafana-operator/docs/)
- [Grafana 대시보드 프로비저닝](../../administration/provisioning/index.md#dashboards)
- [Grafana 데이터 소스 프로비저닝](../../administration/provisioning/index.md#data-sources)
