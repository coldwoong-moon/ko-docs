<!-- 원문: https://grafana.com/docs/grafana/latest/administration/correlations/use-variables-and-transformations/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 상관관계에서 변수와 변환 사용하기

## 시작하기 전에

이 예제에서는 테스트 데이터 소스에서 링크를 만드는 과정을 안내하지만 같은 원칙이 모든 데이터 소스에 적용됩니다.

이 예제는 데이터 소스가 두 개인 시나리오를 모방합니다.

- "msg"라는 필드에 저장된 "2020-01-01 10:00 level=error message=error service=app1.loginService" 형식의 줄이 포함된 로그
- 로그 줄의 서비스 이름에 포함된 애플리케이션(예: app1)의 메트릭

아래 안내에서는 프로비저닝과 regex 변환을 사용하여 각 로그 줄에 포함된 호스트에 대한 메트릭 쿼리를 실행할 수 있는 링크를 설정하는 방법을 보여 줍니다. 또한 logfmt 변환을 보여 주기 위해 서비스의 전체 이름이 포함된 쿼리가 있는 링크도 설정합니다.

## 프로비저닝에서 변수와 변환 사용하기

1. Grafana에 다음 프로비저닝 설정을 추가합니다.

    ```yaml
    datasources:
      - name: Target
        uid: test-target
        type: testdata

      - name: Source
        uid: test-source
        type: testdata
      - name: Source
        uid: test-source
        type: testdata
        correlations:
          - targetUID: test-target
            label: App metrics
            description: Application HTTP request metrics
            config:
              type: query
              target:
                scenario_id: random_walk
                alias: $${application}
              field: msg
              transformations:
                - type: regex
                  field: msg
                  expression: service=(\w+)\.\w+
                  mapValue: application
          - targetUID: test-target
            label: Service metrics
            description: Service metrics
            config:
              type: query
              target:
                scenario_id: random_walk
                alias: $${service}
              field: msg
              transformations:
                - type: logfmt
                  field: msg
    ```

    두 개의 데이터 소스 Source(로그 데이터 소스 모방)와 Target(메트릭 데이터 소스 모방)이 만들어집니다.

    - UID로 Target 데이터 소스를 대상으로 하는 "App metrics"라는 상관관계가 만들어집니다.
        - 레이블과 설명은 텍스트로 제공됩니다
        - 각 상관관계에는 다음 설정이 포함됩니다.
            - 필수 상관관계 유형(query)
            - 테스트 데이터 소스 모델과 일치하는 대상 쿼리
        - "App metrics" 상관관계에는 다음 설정이 포함됩니다.
            - 별칭이 ${application} 변수로 설정됩니다(프로비저닝 파일에서 $는 환경 변수에 접근하는 데 사용되므로 [이스케이프](../../provisioning/index.md#using-environment-variables)해야 합니다).
            - "msg" 필드에서 값을 추출하기 위한 정규식 변환이 만들어집니다
                - 정규식 변환은 로그 줄에 저장된 서비스의 전체 이름에서 애플리케이션 이름을 캡처하는 데 사용됩니다.
                - 변환의 출력은 "application"이라는 변수에 매핑됩니다.
        - "Service metrics" 상관관계도 비슷한 방식으로 만들어지지만, logfmt 변환을 사용하여 로그 메시지를 분해하고 서비스의 전체 이름(예: "app1.loginService")에 접근합니다.
            - 예를 들어 로그 줄 "2020-01-01 10:00 level=error message=error service=app1.loginService"가 입력으로 제공되면 변환은 새 변수 level, message, service를 만듭니다.
            - "service" 변수는 대상 쿼리에서 별칭으로 사용됩니다.

1. Explore로 이동하여 "Source" 데이터 소스를 엽니다.
1. "Raw Frames" 시나리오를 선택하고 로그 줄의 반환을 모방하도록 다음 데이터 프레임을 입력합니다.

    ```json
    [
      {
        "meta": {
          "preferredVisualisationType": "logs"
        },
        "fields": [
          {
            "name": "time",
            "values": [1, 2]
          },
          {
            "name": "msg",
            "values": [
              "level=error msg=error service=app1.loginService",
              "level=debug msg=info service=app2.userProfileService"
            ]
          }
        ]
      }
    ]
    ```

1. 쿼리를 실행하고 로그 줄을 클릭하여 로그 세부 정보를 엽니다.

    [그림: 로그 패널의 상관관계 링크](https://grafana.com/static/img/docs/correlations/correlations-in-logs-panel-10-0.png)

    변환을 사용하여 로그 줄에서 추출한 변수 옆에 "App metrics" 및 "Service metrics" 링크가 표시됩니다

1. "App metrics" 링크를 클릭합니다.
1. 분할 뷰가 열리고 대상 쿼리가 실행됩니다.
1. 로그 줄의 애플리케이션 이름이 대상 쿼리의 별칭 프로퍼티로 채워지는 것을 확인합니다.

    [그림: 보간된 대상 쿼리](https://grafana.com/static/img/docs/correlations/interpolated-target-query-10-0.png)

    이를 통해 소스 결과를 기반으로 특정 쿼리를 실행할 수 있습니다.

    [그림: 보간된 대상 쿼리 결과](https://grafana.com/static/img/docs/correlations/target-query-results-10-0.png)

1. 소스 쿼리로 돌아가 원시 프레임의 선호 시각화 유형을 "table"로 변경하여 테이블 시각화에 링크가 표시되는 방식을 확인합니다.

    ```json
    [
      {
        "meta": {
          "preferredVisualisationType": "table"
        },
        "fields": [...]
      }
    ]
    ```

1. 쿼리를 실행하고 테이블 셀에 링크가 만들어지는 것을 확인합니다.

    [그림: 테이블의 상관관계 링크](https://grafana.com/static/img/docs/correlations/correlations-in-table-10-0.png)
