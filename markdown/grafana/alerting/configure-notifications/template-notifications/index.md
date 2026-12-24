<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/configure-notifications/template-notifications/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 알림을 템플릿으로 만들기

알림 템플릿을 사용하여 알림의 제목, 메시지, 형식을 변경할 수 있습니다.

Grafana는 알림 제목용 **기본 템플릿**(`default.title`)과 알림 메시지용 기본 템플릿(`default.message`)을 하나씩 제공합니다. 두 템플릿 모두 일반적인 경보 세부 정보를 표시합니다.

알림 템플릿을 만들어 알림 메시지의 내용과 형식을 사용자 지정할 수도 있습니다. 예를 들면 다음과 같습니다.

- 이메일의 제목이나 메시지의 제목을 개인화합니다.
- 특정 레이블, 어노테이션, 링크를 선택하거나 생략하는 것처럼 알림 안의 텍스트를 수정합니다.
- 텍스트에 굵은 글꼴과 기울임꼴 스타일을 지정하고 줄 바꿈을 추가하거나 제거합니다.

하지만 제한 사항이 있습니다. 다음은 할 수 없습니다.

- 시각적 모양 수정: 시각적 변경을 위해 이메일 알림에 HTML이나 CSS를 추가하는 것. 사용자 지정 블록이나 적응형 카드를 추가하는 것처럼 Slack이나 Microsoft Teams 같은 메시징 서비스에서 알림의 디자인을 변경하는 것.
- 미디어와 데이터 관리: 새 JSON 필드를 추가하거나 웹훅에 XML 데이터를 보내는 것처럼 템플릿에 전달되는 데이터 구조나 형식을 사용자 지정하는 것. 설정에 정의된 것 이상으로 웹훅의 HTTP 헤더를 수정하거나 이미지의 수, 크기, 배치를 조정하는 것.

Grafana Cloud에서는 기본적으로 알림 템플릿을 최대 30개 만들 수 있습니다. 백그라운드 작업이 템플릿을 저장소와 동기화하는 동안 템플릿 변경이 적용되기까지 1~2분이 걸릴 수 있습니다.

다음은 알림에 있는 각 경보의 summary와 description 어노테이션을 표시하는 [예](examples.md)입니다.

```go
{{ define "custom.alerts" -}}
{{ len .Alerts }} alert(s)
{{ range .Alerts -}}
  {{ template "alert.summary_and_description" . -}}
{{ end -}}
{{ end -}}
{{ define "alert.summary_and_description" }}
  Summary: {{.Annotations.summary}}
  Status: {{ .Status }}
  Description: {{.Annotations.description}}
{{ end -}}
```

알림 메시지는 다음과 같습니다.

```
2 alert(s)

  Summary: The database server db1 has exceeded 75% of available disk space.
  Status: firing
  Description: This alert fires when a database server is at risk of running out of disk space. You should take measures to increase the maximum available disk space as soon as possible to avoid possible corruption.

  Summary: The web server web1 has been responding to 5% of HTTP requests with 5xx errors for the last 5 minutes.
  Status: resolved
  Description: This alert fires when a web server responds with more 5xx errors than expected. This could be an issue with the web server or a backend service.
```

!!! note

    경보 인스턴스에 대한 추가 정보를 알림 템플릿에 더하지 마세요. 이 정보는 알림 메시지에서만 보이기 때문입니다.

    대신 [어노테이션이나 레이블을 사용](../../alerting-rules/templates/index.md)하여 경보에 직접 정보를 추가해야 합니다. 그러면 Grafana 안의 경보 상태와 경보 이력에서도 정보를 볼 수 있습니다. 그런 다음 알림 템플릿에서 새 경보 어노테이션이나 레이블을 출력할 수 있습니다.

#### 수신 지점의 알림 템플릿 선택하기

알림 템플릿은 이메일이나 Slack 같은 특정 수신 지점 통합에 묶이지 않으며, 같은 템플릿을 여러 수신 지점에서 공유할 수 있습니다.

알림 템플릿은 수신 지점에 할당되어 수신 지점 통합으로 전송되는 알림 메시지를 결정합니다.

[그림: 경보 규칙 쿼리부터 경보 알림 메시지 전송까지의 경보 알림 과정 흐름.](https://grafana.com/media/docs/alerting/how-notification-templates-works.png)

기본적으로 Grafana는 알림 메시지의 형식을 지정하는 `{{define "default.title"}}`과 `{{define "default.message"}}` 같은 기본 템플릿을 제공합니다.

## Grafana Cloud AI 생성 템플릿

Grafana Cloud 사용자는 내장 AI 도구를 사용하여 적절한 [경보 템플릿 언어](https://grafana.com/docs/grafana-cloud/alerting-and-irm/alerting/configure-notifications/template-notifications/language/)로 템플릿을 생성할 수 있습니다.

AI를 사용하여 템플릿을 만들려면 다음 단계를 따르세요.

1. **Alerting -> Contact points**로 이동합니다.

1. Notification Templates 탭을 클릭한 다음 **+ New notification template** 버튼을 클릭합니다.

1. 템플릿의 이름을 지정합니다.

1. Template group 섹션에서 **Generate with AI** 버튼을 클릭합니다.

1. AI 도구에 프롬프트를 제공하거나 예제 프롬프트 중 하나를 선택하고 필요하면 편집합니다.

1. **Save**를 클릭합니다.

## 추가 정보

알림 템플릿을 작성하는 방법에 대한 자세한 내용은 다음을 참고하세요.

- [알림 템플릿 선택, 생성, 미리보기](manage-notification-templates.md)
- [알림 템플릿 레퍼런스](reference.md)
- [알림 템플릿 예제](examples.md)

!!! tip

    템플릿의 실용적인 예제는 [템플릿 시작하기 튜토리얼](https://grafana.com/tutorials/alerting-get-started-pt4/)을 참고하세요.
