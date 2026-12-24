<!-- 원문: https://grafana.com/docs/grafana/latest/tutorials/provision-dashboards-and-data-sources/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 대시보드와 데이터 소스 프로비저닝하기

## 소개

버전 관리되는 설정 파일로 Grafana를 프로비저닝하여 여러 팀에서 대시보드와 데이터 소스를 재사용하는 방법을 알아봅니다.

이 튜토리얼에서는 다음을 수행합니다.

- 대시보드를 프로비저닝합니다.
- 데이터 소스를 프로비저닝합니다.

### 사전 요구 사항

- Grafana 7.0
- 튜토리얼을 진행하는 시스템의 관리자 권한

## 코드형 구성

코드형 구성(configuration as code)은 시스템의 설정을 데이터베이스가 아니라 버전 관리되고 사람이 읽을 수 있는 설정 파일의 집합으로 저장하는 방식입니다. 이러한 설정 파일은 여러 환경에서 재사용하여 리소스 중복을 피할 수 있습니다.

조직 안에서 대시보드와 데이터 소스의 수가 늘어나면 변경 사항을 수동으로 관리하는 일이 번거롭고 오류가 발생하기 쉬워집니다. 여러 팀이 같은 대시보드를 다시 설계하지 않도록 재사용을 장려하는 것이 중요해집니다.

Grafana는 *프로비저닝*을 통해 코드형 구성을 지원합니다. 현재 프로비저닝을 지원하는 리소스는 다음과 같습니다.

- [대시보드](../../administration/provisioning/index.md#dashboards)
- [데이터 소스](../../administration/provisioning/index.md#datasources)

## 프로비저닝 디렉터리 설정하기

리소스 프로비저닝을 시작하기 전에 Grafana가 *프로비저닝 디렉터리*를 찾을 위치를 알아야 합니다. 프로비저닝 디렉터리에는 Grafana가 시작될 때마다 적용되고 실행 중에 계속 업데이트되는 설정 파일이 들어 있습니다.

기본적으로 Grafana는 Grafana가 설치된 시스템의 설정 디렉터리(grafana > conf)에서 프로비저닝 디렉터리를 찾습니다. 하지만 Grafana 관리자라면 설정 파일을 네트워크 폴더 같은 공유 리소스에 두고 싶을 수 있으며, 이 경우 프로비저닝 디렉터리의 경로를 변경해야 합니다.

기본 설정 파일에서 `paths.provisioning` 프로퍼티를 설정하여 다른 경로를 지정할 수 있습니다.

```ini
[paths]
provisioning = <path to config files>
```

설정 파일에 대한 자세한 정보는 [Grafana 문서](https://grafana.com/docs/grafana/latest/)의 [설정](../../setup-grafana/configure-grafana/index.md)을 참고하세요.

프로비저닝 디렉터리는 다음 구조를 가정합니다.

```
provisioning/
  datasources/
    <yaml files>
  dashboards/
    <yaml files>
```

다음으로 데이터 소스를 프로비저닝하는 방법을 살펴보겠습니다.

## 데이터 소스 프로비저닝하기

각 데이터 소스 프로비저닝 설정 파일에는 프로비저닝된 데이터 소스 집합의 원하는 상태를 지정하는 *매니페스트*가 포함됩니다.

시작할 때 Grafana는 설정 파일을 로드하고 매니페스트에 나열된 데이터 소스를 프로비저닝합니다.

대시보드에 사용할 수 있는 [TestData](../../datasources/testdata/index.md) 데이터 소스를 설정해 보겠습니다.

#### 데이터 소스 매니페스트 만들기

1. `provisioning/datasources/` 디렉터리에 다음 내용으로 `default.yaml`이라는 파일을 만듭니다.

    ```yaml
    apiVersion: 1

    datasources:
      - name: TestData
        type: testdata
    ```

1. Grafana를 재시작하여 새 변경 사항을 로드합니다.
1. 사이드바에서 **Configuration**(톱니바퀴) 아이콘 위에 커서를 올리고 **Data Sources**를 클릭합니다. TestData가 데이터 소스 목록에 나타납니다.

> 설정 옵션은 데이터 소스 유형에 따라 다를 수 있습니다. 특정 데이터 소스를 설정하는 방법에 대한 자세한 정보는 [데이터 소스](../../administration/provisioning/index.md#datasources)를 참고하세요.

## 대시보드 프로비저닝하기

각 대시보드 설정 파일에는 *대시보드 프로바이더* 집합의 원하는 상태를 지정하는 매니페스트가 포함됩니다.

대시보드 프로바이더는 대시보드 정의를 찾을 위치와 대시보드를 넣을 위치를 Grafana에 알려 줍니다.

Grafana는 대시보드 정의의 변경 사항을 정기적으로 확인합니다(기본적으로 10초마다).

프로비저닝하려는 대시보드를 찾을 위치를 Grafana가 알 수 있도록 대시보드 프로바이더를 정의해 보겠습니다.

#### 대시보드 프로바이더 정의하기

`provisioning/dashboards/` 디렉터리에 다음 내용으로 `default.yaml`이라는 파일을 만듭니다.

```yaml
apiVersion: 1

providers:
  - name: Default # A uniquely identifiable name for the provider
    folder: Services # The folder where to place the dashboards
    type: file
    options:
      path:
        <path to dashboard definitions>
        # Default path for Windows: C:/Program Files/GrafanaLabs/grafana/public/dashboards
        # Default path for Linux is: /var/lib/grafana/dashboards
```

대시보드 프로바이더를 설정하는 방법에 대한 자세한 정보는 [대시보드](../../administration/provisioning/index.md#dashboards)를 참고하세요.

#### 대시보드 정의 만들기

1. 대시보드 프로바이더에서 지정한 대시보드 정의 디렉터리, 즉 `options.path`에 다음 내용으로 `cluster.json`이라는 파일을 만듭니다.

    ```json
    {
      "__inputs": [],
      "__requires": [],
      "annotations": {
        "list": []
      },
      "editable": false,
      "gnetId": null,
      "graphTooltip": 0,
      "hideControls": false,
      "id": null,
      "links": [],
      "panels": [
        {
          "aliasColors": {},
          "bars": false,
          "dashLength": 10,
          "dashes": false,
          "datasource": "TestData",
          "fill": 1,
          "gridPos": {
            "h": 8,
            "w": 24,
            "x": 0,
            "y": 0
          },
          "id": 2,
          "legend": {
            "alignAsTable": false,
            "avg": false,
            "current": false,
            "max": false,
            "min": false,
            "rightSide": false,
            "show": true,
            "total": false,
            "values": false
          },
          "lines": true,
          "linewidth": 1,
          "links": [],
          "nullPointMode": "null",
          "percentage": false,
          "pointradius": 5,
          "points": false,
          "renderer": "flot",
          "repeat": null,
          "seriesOverrides": [],
          "spaceLength": 10,
          "stack": false,
          "steppedLine": false,
          "targets": [],
          "thresholds": [],
          "timeFrom": null,
          "timeShift": null,
          "title": "CPU Usage",
          "tooltip": {
            "shared": true,
            "sort": 0,
            "value_type": "individual"
          },
          "type": "graph",
          "xaxis": {
            "buckets": null,
            "mode": "time",
            "name": null,
            "show": true,
            "values": []
          },
          "yaxes": [
            {
              "format": "short",
              "label": null,
              "logBase": 1,
              "max": null,
              "min": null,
              "show": true
            },
            {
              "format": "short",
              "label": null,
              "logBase": 1,
              "max": null,
              "min": null,
              "show": true
            }
          ]
        }
      ],
      "refresh": "",
      "rows": [],
      "schemaVersion": 16,
      "tags": ["kubernetes"],
      "templating": {
        "list": []
      },
      "time": {
        "from": "now-6h",
        "to": "now"
      },
      "timepicker": {},
      "timezone": "browser",
      "title": "Cluster",
      "version": 0
    }
    ```

1. Grafana를 재시작하여 새 대시보드를 프로비저닝하거나 Grafana가 대시보드를 자동으로 만들 때까지 10초 기다립니다.
1. 사이드바에서 **Dashboards**(사각형) 아이콘 위에 커서를 올린 다음 **Manage**를 클릭합니다. 대시보드가 **Services** 폴더에 나타납니다.

> 대시보드 정의에 `id`를 지정하지 않으면 Grafana가 프로비저닝 중에 할당합니다. 다른 대시보드에서 이 대시보드를 참조하려면 `id`를 직접 설정할 수 있습니다. 여러 대시보드에 같은 `id`를 사용하면 충돌이 발생하므로 사용하지 않도록 주의하세요.

## 요약

이 튜토리얼에서는 버전 관리되는 설정 파일로 Grafana를 프로비저닝하여 여러 팀에서 대시보드와 데이터 소스를 재사용하는 방법을 배웠습니다.

패널과 설정이 더 추가될수록 대시보드 정의는 다루기 어려워질 수 있습니다. 대시보드 정의를 더 쉽게 관리하는 데 사용할 수 있는 여러 오픈 소스 도구가 있습니다.

- [grafana-dash-gen](https://github.com/uber/grafana-dash-gen) (Javascript)
- [grafanalib](https://github.com/weaveworks/grafanalib) (Python)
- [grafonnet-lib](https://github.com/grafana/grafonnet-lib) (Jsonnet)
- [grafyaml](https://docs.openstack.org/infra/grafyaml/) (YAML)

### 더 알아보기

- [Grafana 프로비저닝하기](../../administration/provisioning/index.md)
