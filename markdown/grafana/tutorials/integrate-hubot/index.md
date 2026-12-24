<!-- 원문: https://grafana.com/docs/grafana/latest/tutorials/integrate-hubot/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Hubot을 Grafana와 통합하기

Grafana 2.0에는 그래프나 패널을 PNG 이미지로 렌더링할 수 있는 훌륭한 기능이 포함되었습니다.

어떤 데이터 소스를 사용하든 그래프의 PNG 이미지는 브라우저에서 보이는 것과 동일하게 표시됩니다.

이 가이드에서는 [Hubot-Grafana](https://github.com/stephenyeargin/hubot-grafana) 플러그인을 설치하고 설정하는 방법을 보여 줍니다. 이 플러그인을 사용하면 Slack, Basecamp 또는 기타 지원되는 Hubot 어댑터의 채널에서 바로 Hubot에게 대시보드나 그래프를 렌더링하도록 지시할 수 있습니다. 봇은 그래프 이미지와 그래프로 이동하는 링크로 응답합니다.

[그림: hubot_grafana.png](https://grafana.com/static/img/docs/tutorials/hubot_grafana.png)

## Hubot이란 무엇인가요?

[Hubot](https://hubot.github.com/)은 여러 채팅 서비스와 함께 사용할 수 있는 범용의 확장 가능한 챗봇이며, 채팅방에서 무엇이든 자동화할 수 있는 방대한 서드 파티 플러그인 라이브러리를 갖추고 있습니다.

## Hubot 설치하기

Hubot은 설치하고 호스팅하기가 매우 쉽습니다. 아직 실행 중인 봇이 없다면 공식 [Hubot 시작하기](https://hubot.github.com/docs/) 가이드를 읽어 보세요.

## Hubot-Grafana 스크립트 설치하기

Hubot 프로젝트 저장소에서 `npm`을 사용하여 Grafana 플러그인을 설치합니다.

```bash
npm install hubot-grafana --save
```

external-scripts.json 파일을 편집하고 플러그인 목록에 hubot-grafana를 추가합니다.

```json
["hubot-pugme", "hubot-shipit", "hubot-grafana"]
```

## 설정하기

Hubot-Grafana 플러그인이 제대로 작동하려면 두 개의 환경 변수를 설정해야 합니다.

```bash
export HUBOT_GRAFANA_HOST=https://play.grafana.org
export HUBOT_GRAFANA_API_KEY=abcd01234deadbeef01234
```

그래프의 모양을 제어하기 위해 설정할 수 있는 [추가 환경 변수](https://github.com/stephenyeargin/hubot-grafana?tab=readme-ov-file#general-settings)가 있습니다.

### Grafana 서버 사이드 렌더링

hubot 플러그인은 phantomjs를 사용하여 서버에서 모든 패널을 렌더링할 수 있는 Grafana 서버 사이드 렌더링 기능을 활용합니다. Grafana에는 phantomjs 바이너리가 포함되어 있습니다(Linux만 해당).

이 기능이 작동하는지 확인하려면 패널 공유 대화 상자의 `Direct link to rendered image` 링크를 사용해 보세요. 이 링크를 열었을 때 이미지가 표시되지 않으면 phantomjs가 작동하는 데 필요한 글꼴 패키지가 설치되어 있는지 확인하세요.

### Grafana API 키

[그림: orgdropdown_api_keys.png](https://grafana.com/static/img/docs/v2/orgdropdown_api_keys.png)

환경 변수 `HUBOT_GRAFANA_API_KEY`를 Grafana API 키로 설정해야 합니다. 키는 Organization 드롭다운에 있는 API Keys 페이지에서 추가할 수 있습니다.

### 이미지 업로드

렌더링된 그래프를 업로드하는 방법은 여러 가지가 있습니다. Slack, Rocket.Chat 또는 Telegram을 사용하는 경우 어댑터의 기본 업로더가 해당 API를 통해 전송을 처리합니다. Hubot이 업로드를 지원하지 않는 플랫폼(예: IRC)에서 호스팅되는 경우 [내장 S3 업로더](https://github.com/stephenyeargin/hubot-grafana/wiki/Amazon-S3-Image-Hosting)를 사용할 수 있습니다. S3를 설정하면 어댑터의 업로드 기능을 사용하지 않습니다.

## Hubot 명령

- `hubot graf list`
    - 사용할 수 있는 대시보드를 나열합니다
- `hubot graf db graphite-carbon-metrics`
    - 대시보드의 모든 패널을 그래프로 표시합니다
- `hubot graf db graphite-carbon-metrics:3`
    - 특정 대시보드에서 id가 3인 패널만 그래프로 표시합니다
- `hubot graf db graphite-carbon-metrics:cpu`
    - 제목에 "cpu"(대소문자 구분 안 함)가 포함된 패널만 그래프로 표시합니다
- `hubot graf db graphite-carbon-metrics now-12hr`
    - 12시간 전부터 현재까지의 시간 범위로 대시보드를 가져옵니다
- `hubot graf db graphite-carbon-metrics now-24hr now-12hr`
    - 24시간 전부터 12시간 전까지의 시간 범위로 대시보드를 가져옵니다
- `hubot graf db graphite-carbon-metrics:3 now-8d now-1d`
    - 8일 전부터 어제까지의 시간 범위로 특정 대시보드의 세 번째 패널만 가져옵니다
- `hubot graf db graphite-carbon-metrics host=carbon-a`
    - `$host` 매개변수를 `carbon-a`로 설정하여 템플릿 대시보드를 가져옵니다

## 별칭

위의 hubot 명령 중 일부는 길어질 수 있고 대시보드 슬러그(url id)를 기억해야 할 수도 있습니다. 자주 확인하고 싶은(예를 들어 모바일에서) 즐겨 찾는 그래프가 몇 개 있다면 hubot 스크립트 `hubot-alias`로 hubot 명령 별칭을 만들 수 있습니다.

다음과 같이 설치합니다.

```bash
npm i --save hubot-alias
```

이제 `external-scripts.json`의 플러그인 목록에 `hubot-alias`를 추가하고 hubot을 다시 시작합니다.

이제 다음과 같이 별칭을 추가할 수 있습니다.

- `hubot alias graf-lb=graf db loadbalancers:2 now-20m`

[그림: hubot_grafana2.png](https://grafana.com/static/img/docs/tutorials/hubot_grafana2.png)

## 요약

Grafana는 언젠가 통합된 Slack 및 Hipchat 기능을 제공할 예정이지만 그때까지 기다릴 필요는 없습니다. Grafana 2에는 phantomjs를 사용하여 모든 패널을 png로 렌더링할 수 있는 매우 영리한 서버 사이드 렌더링 기능이 포함되었습니다. Grafana용 hubot 플러그인은 오늘 바로 설치하여 사용할 수 있습니다!
