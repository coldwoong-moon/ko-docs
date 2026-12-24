<!-- 원문: https://prometheus.io/docs/guides/contributing/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 기여하기

# 기여자 가이드

이 문서는 모든 경험 수준의 기여자를 위한 일반 지침을 제공합니다.

처음이라면 먼저 [작업할 항목을 고르는 방법](#how-to-pick-something-to-work-on)을 확인하는 것이 좋습니다.

변경 사항을 기여하려는 숙련된 기여자라면 [개략적인 절차](#how-to-get-a-pr-merged)를 확인하세요.

더 복잡한 일에 대한 구체적인 계획이 이미 있다면 [제안 절차](#proposal-process)를 참고하세요.

이 문서는 `prometheus/prometheus` 저장소를 위한 가이드입니다. 이 중 많은 부분이 Prometheus 커뮤니티의 다른 저장소에도 적용되지만, 그 프로젝트에는 자체 가이드와 규칙이 있을 수 있습니다. 저장소별 정보는 각 저장소의 README.md와 CONTRIBUTING.md 파일을 확인하세요.

## PR을 병합하는 방법

첫 번째 기여를 작업 중이라면 이 문서 전체를 읽어 주세요. 이 절은 숙련된 오픈 소스 기여자를 대상으로 합니다.

- `make test`로 변경 사항을 로컬에서 테스트하고, 가능하면 변경 사항에 대한 테스트를 추가합니다.
- CI에서 린트 실패를 피하려면 `make common-format`과 `make lint`를 실행하고 문제를 수정하는 것이 유용합니다.
- DCO에 서명하기 위해 `git commit -s`로 커밋합니다.
- 일반적으로 저장소의 기본 브랜치에 대해 PR을 엽니다. 대부분 `main`이고 때로는 `master`입니다. 예외적인 경우에는 리뷰어가 도와줍니다.
- 리뷰어는 자동으로 할당되어야 합니다. 제때 응답하는 것을 목표로 하지만, 다른 우선순위 때문에 지연될 수 있습니다.
- 실패한 CI 작업의 결과를 확인합니다. 모두 성공해야 합니다.
- 리뷰어가 변경을 요청할 수 있습니다. 이를 빠르게 처리하면 PR의 처리 시간이 개선됩니다.

GitHub 프로세스에 대한 자세한 내용은 [GitHub 지침](#github-guidelines)을 참고하세요.

## 소통 채널

일반적인 [사용자를 위한 커뮤니티 채널](https://prometheus.io/community)은 Prometheus가 아닌 개발에 Prometheus 코드를 사용하는 것(예: Prometheus 계측 라이브러리로 코드 계측)을 포함해 Prometheus의 사용을 논의하기 위한 것입니다. Prometheus 구성 요소 자체의 개발은 이 절에서 설명하는 다른 채널을 통해 이루어집니다.

### GitHub

기여는 GitHub 풀 리퀘스트에서 검토됩니다. 자세한 내용은 아래의 [GitHub 지침](#github-guidelines)을 참고하세요. GitHub 이슈는 특정 버그와 기능 요청을 논의하기에 좋은 방법인 경우가 많습니다. 비공식적이거나 포괄적인 논의에는 아래의 다른 채널이 더 적절할 수 있습니다.

### CNCF Slack

비공식적인 채팅 형태의 논의는 [CNCF Slack](https://slack.cncf.io/)에서 많이 이루어집니다. 주요 개발 채널은 `#prometheus-dev`이지만 전문 채널도 많이 있습니다. `#prometheus-protobuf-dev`처럼 `#prometheus-...-dev` 형태의 채널 이름을 찾아보세요.

Slack은 사일로라는 점에 유의하세요. 콘텐츠는 외부 검색 엔진에 색인되지 않고, 콘텐츠를 내보내고 보관하는 쉬운 방법이 없으며, 읽기 전용 접근에도 로그인이 필요합니다. 따라서 Slack의 모든 것을 일시적이고 일반 대중이 접근할 수 없는 것으로 간주하세요. Slack 콘텐츠는 영원히 보존되지도 않습니다. 논의의 결과 같은 중요한 정보는 접근 가능하고 오래 남도록 다른 채널(예: [GitHub](#github)이나 [메일링 리스트](#developer-mailing-list))을 통해서도 게시해야 합니다. 링크된 메시지의 내용을 요약하지 않은 채 다른 매체에서 Slack 메시지로 링크하는 것은 피하세요.

### 개발자 메일링 리스트

[prometheus-developers](https://groups.google.com/forum/#!forum/prometheus-developers) 메일링 리스트([미러](https://www.mail-archive.com/prometheus-developers@googlegroups.com/))는 공지와 포괄적인 주제에 대한 더 공식적인 논의에 적합합니다. 메일링 리스트 아카이브는 검색 엔진에 색인되므로, 과거 논의를 찾고 Slack 같은 사일로에서 정보가 사라지지 않게 하는 좋은 방법입니다.

### 개발자 서밋

개발자 서밋은 더 복잡한 개발 주제를 논의하는 공개 회의입니다. 일정, 회의록, 그 밖의 많은 세부 정보는 아래의 [전용 절](#developer-summit-details)을 참고하세요.

### 작업 그룹

특정 주제를 작업하는 개발자들이 어느 정도 정기적으로 온라인 회의를 하고 싶으면 작업 그룹을 시작합니다. 작업 그룹 회의는 공개이며 [Prometheus 캘린더](https://calendar.google.com/calendar/u/0/embed?src=prometheus.io_bdf9qgm081nrd0fe32g3olsld0%40group.calendar.google.com)를 통해 게시됩니다.

## 작업할 항목을 고르는 방법

작업하기에 가장 좋은 기능이나 버그는 자신에게 중요한 것입니다. 이미 사용자이거나 전문가인 것, 또는 전문가가 되고 싶은 것입니다.

Prometheus 커뮤니티는 작업하기 좋은 이슈를 찾는 데 두 가지 방법으로 도움을 주려고 합니다.

1. `good-first-issue` 레이블을 찾으세요. 이 레이블은 새로운 기여자에게 좋은 출발점이라고 생각하는 작업을 식별합니다.
2. 더 복잡한 이슈를 해결하고 싶다면 `triage/accepted` 레이블을 찾으세요. 이 레이블은 이슈가 분류되었고, 필요한 모든 정보가 수집되었으며, 작업을 시작할 수 있음을 나타냅니다. `triage/needs-triage`와 `triage/needs-information` 레이블은 아직 아무도 이슈를 살펴볼 시간이 없었거나 더 많은 정보가 필요함을 뜻합니다. `triage/needs-triage`나 `triage/needs-information` 레이블이 붙은 이슈는 작업하지 마세요.

## 제안 절차

더 큰 변경과 아이디어에는 [제안 저장소](https://github.com/prometheus/proposals/)에서의 공식적인 제안과 검토가 필요합니다. 자세한 내용은 승인된 [제안에 관한 제안](https://github.com/prometheus/proposals/blob/main/proposals/0001-proposal-process.md)을 읽어 보세요.

## GitHub 지침

커밋 메시지는 커밋에서 이루어진 변경을 설명해야 합니다.
커밋이 얼마나 커야 하거나 작아야 하는지에 대한 강한 의견은 없으므로, 최선의 판단에 따라 논리적인 일련의 변경을 만드세요. 좋은 커밋은 검토를 쉽게 하므로 더 빨리 병합될 수 있습니다. 예를 들어 버그를 드러내는 테스트를 추가하는 커밋을 둔 다음 버그를 수정하는 별도의 커밋을 두는 것은 좋은 패턴입니다.
커밋 메시지에는 `Signed-off-by: <author identity>` 줄이 포함되어야 합니다. 이로써 작성자는 *해당* 특정 기여에 대해 https://developercertificate.org/ 에 게시된 약관에 동의합니다.

제안하고 싶은 변경이 있으면 Prometheus의 개인 포크에 푸시하고 기본 브랜치에 대해 풀 리퀘스트를 여세요. 기본 브랜치는 보통 `main`이지만 일부 저장소에서는 `master`일 수 있습니다.
일부 상황에서는 `release-3.5` 같은 릴리스 브랜치에 대한 PR이 필요합니다. 가장 일반적인 상황은 새 릴리스의 릴리스 후보에 대한 수정이나 Prometheus LTS 버전에 대한 수정입니다. 확실하지 않으면 이 문서에서 언급한 채널 중 하나를 통해 물어보세요.

필요한 리뷰어는 자동으로 추가됩니다. 변경을 검토해야 하거나 검토하고 싶어 하는 다른 사람은 댓글에서 사용자 이름으로 언급할 수 있지만, 무작위로 커뮤니티 멤버를 호출하는 것은 피해 주세요.

모든 PR에서 실행되는 검사가 있습니다. 병합하려면 모든 검사가 성공해야 합니다. 실패한 검사는 PR 작성자가 조사하고 해결해야 합니다.

리뷰어가 변경을 요청할 수 있습니다. 검토 중에 추가 수정 커밋으로 PR이 발전하는 것은 일반적인 관행입니다. 리뷰어는 병합할 때 이를 일관된 커밋 집합으로 스쿼시할 수 있지만, 최종 커밋 메시지가 의미 있고 자동 생성되지 않도록 해야 합니다. 또는 리뷰어가 병합하기 전에 커밋을 합리적으로 묶도록 작성자에게 요청할 수도 있습니다. 풀 리퀘스트를 위한 브랜치를 리베이스하는 것은 일반적으로 괜찮습니다. 아직 `main` 브랜치에 포함되지 않은 커밋을 기반으로 다른 사람이 변경한 경우에만 커밋 작성자가 그 커밋을 다시 쓰는 것을 삼가야 합니다. PR이 너무 커지거나 관련 없는 관심사(예: 리팩터링과 로직 변경)가 섞이면, 검토하기 쉽도록 별도의 PR로 나누는 것을 고려하세요.

## AI가 생성한 기여

Prometheus 작성자들은 코드를 생성하는 데 AI 도구를 사용하는 것을 막지 않습니다.
그러나 각 커밋에 [DCO](https://developercertificate.org/)를 요구하며, 작성자는 이를 통해 기여가 전부 또는 일부 본인에 의해 만들어졌고 이를 제출할 권리가 있음을 증명합니다. 또는 기여가 이전 저작물을 기반으로 한다면, 그것이 적절한 오픈 소스 라이선스의 적용을 받으며 작성자가 그 라이선스에 따라 수정된 저작물을 제출할 권리가 있음을 증명합니다. 자세한 내용은 https://www.linuxfoundation.org/legal/generative-ai 를 참고하세요.
사람인 작성자는 제출하는 코드를 완전히 이해해야 합니다. DCO를 고려하고, AI가 생성한 코드를 제출하기 전에 신중하게 검토해 주세요. 예를 들어 해당 커밋에 `Assisted-by: <name of AI tool used>`를 추가하는 방식으로 AI 도구 사용을 명시적으로 밝히는 것을 권장합니다.

이슈와 PR에 관한 논의에서는 사람과의 대화를 강하게 선호합니다.

### AI 봇 풀 리퀘스트

`prometheus/prometheus`에 병합되는 모든 변경은 문제를 잡아내고 리뷰어 사이에 코드베이스 지식을 공유하기 위해 최소 두 사람(일반적으로 작성자와 검토하는 유지 관리자)의 눈을 거쳐야 합니다. 이는 AI 코딩 봇이나 에이전트가 풀 리퀘스트를 열 때도 적용됩니다.

- AI의 도움을 받은 풀 리퀘스트는 되도록 자신의 GitHub 계정에서 열거나, 봇의 풀 리퀘스트를 직접 트리거했으며 책임진다는 점을 풀 리퀘스트 설명에 명시적으로 밝히세요.
- 유지 관리자가 AI 봇 풀 리퀘스트를 트리거하거나, 안내하거나, 소유권을 주장하면 작성자로 간주됩니다. 그 유지 관리자가 GitHub에서 봇의 커밋을 검토하더라도, 병합하기 전에 두 번째 유지 관리자가 여전히 풀 리퀘스트를 검토하고 승인해야 합니다.
- 소유권을 주장하는 사람 없이 AI 봇이 풀 리퀘스트를 열면, 병합하려면 유지 관리자 두 명의 승인이 필요하거나, 한 유지 관리자가 소유권을 주장하고 두 번째 유지 관리자가 승인해야 합니다.
- `prombot`이나 Dependabot 같은 결정적 자동화는 이 규칙에서 면제되며 유지 관리자 한 명의 승인만 필요합니다.

## 코딩 스타일

특정 언어의 코딩 스타일에 대해서는 다른 곳에 많은 글이 있습니다. Prometheus 기여에서는 다음을 지키세요.

- 해당 언어의 관용적인 코드를 사용합니다.
- 주변의 기존 스타일을 따릅니다. 스타일 개선과 코드 변경을 섞지 마세요.
- 린터가 많이 있으므로 `make format`, `make lint`, `make style`을 사용해 코드의 서식을 올바르게 맞춥니다.
- 올바른 영어 문법과 문장 부호를 사용합니다. 불필요하게 줄여 쓰지 마세요.
    - 나쁨: `// batchQueue full, try again later`
    - 좋음: `// The batchQueue is full, so we need to try again later.`
- Markdown에서는 줄이 URL로 끝나지 않는 한 단락마다 한 줄로 쓰는 대신 줄 길이를 80자로 제한합니다. 그러면 검토에서 댓글을 달기가 훨씬 쉬워집니다.

### Go 스타일 가이드

Go는 Prometheus와 그 생태계에서 사용하는 주요 프로그래밍 언어입니다. Go 기반 프로젝트는 매우 비슷한 스타일을 따르는 경향이 있으며, Prometheus도 예외는 아닙니다. https://go.dev/wiki/CodeReviewComments 는 세부 사항에 대한 훌륭한 자료입니다. 그 외에 여기서 언급할 만한 몇 가지 규칙이 있습니다.

- 이름 있는 임포트를 별도의 블록에 두는 경우가 많습니다. 블록은 표준 라이브러리 / 다른 저장소 / 같은 저장소로 묶어야 합니다.
- 내보낸 타입에 대한 문서 주석은 (거짓 양성이 너무 많아) 린터가 강제하지 않지만 중요하게 생각합니다. 의미가 있는 곳에 사용하세요.
- 긴 함수 시그니처는 다음과 같은 방식으로 여러 줄로 나눕니다. 첫 줄은 여는 괄호로 끝내고, 함수 매개변수는 적절하다고 생각하는 만큼의 줄에 배치한 다음, 닫는 괄호로 시작하는 별도의 줄을 둡니다. 예를 들면 다음과 같습니다.

```go
func (s *shards) sendSamples(
	ctx context.Context, samples []prompb.TimeSeries,
	sampleCount, exemplarCount, histogramCount int,
	pBuf *proto.Buffer, buf compression.EncodeBuffer, compr compression.Type,
) error {
```
**잘못된 예**

```go
func (s *shards) sendSamples(ctx context.Context, samples []prompb.TimeSeries,
	sampleCount, exemplarCount, histogramCount int,
	pBuf *proto.Buffer, buf compression.EncodeBuffer, compr compression.Type) error {
```
**또는**

```go
func (s *shards) sendSamples(
    ctx context.Context, samples []prompb.TimeSeries,
	sampleCount, exemplarCount, histogramCount int,
	pBuf *proto.Buffer, buf compression.EncodeBuffer, compr compression.Type) error {
```

## 개발자 서밋 세부 정보

개발자 서밋은 보통 매월 마지막 목요일에 온라인 회의로 열립니다. 현재 일정은 [Prometheus 캘린더](https://calendar.google.com/calendar/u/0/embed?src=prometheus.io_bdf9qgm081nrd0fe32g3olsld0%40group.calendar.google.com)를 참고하세요. 또한 어떤 이유로든 활동적인 Prometheus 개발자가 한 장소에 충분히 모일 때마다 종일 대면 서밋을 여는 것을 목표로 하며, 일반적으로 [PromCon](https://promcon.io/)이나 [Kubecon EU](https://events.linuxfoundation.org/kubecon-cloudnativecon-europe/) 같은 콘퍼런스에서 열립니다.

온라인 회의는 모두에게 열려 있지만, 대면 회의에는 운영상의 이유로 일부 제한이 있을 수 있습니다. 확실하지 않으면 위에 나열된 채널을 통해 문의해 주시면 가능한 방법을 찾아보겠습니다. 대면 서밋도 최선의 노력을 기준으로 온라인 참가자가 참여할 수 있게 하려고 합니다.

Prometheus 팀은 다른 채널을 통한 최근 논의를 바탕으로 안건을 선정합니다. 회의록(아래 참고) 맨 위에 추가하거나 서밋 최소 24시간 전에 [개발자 메일링 리스트](https://groups.google.com/forum/#!forum/prometheus-developers)로 메일을 보내 주제를 명시적으로 제안할 수 있습니다.

### 회의록

[계속 이어지는 회의록 문서](https://docs.google.com/document/d/1uurQCi5iVufhYHGlBZ8mJMK_freDFKPG0iYBQqJ9fvA)(현재 버전은 2024-09-13에 시작)를 유지 관리합니다.

과거 회의록:

- [2017 개발자 서밋 회의록](https://docs.google.com/document/d/1DaHFao0saZ3MDt9yuuxLaCQg8WGadO8s44i3cxSARcM)
- [2018 개발자 서밋 회의록](https://docs.google.com/document/d/1-C5PycocOZEVIPrmM1hn8fBelShqtqiAmFptoG4yK70)
- [2019 개발자 서밋 회의록](https://docs.google.com/document/d/1NQIX78nwBhfLZD3pAb0PK-uBKYqnkzjjVhOQ-kIaEGU)
- [2019 개발자 서밋 2 회의록](https://docs.google.com/document/d/1VVxx9DzpJPDgOZpZ5TtSHBRPuG5Fr3Vr6EFh8XuUpgs)
- [2020 가상 개발자 서밋 1 회의록](https://docs.google.com/document/d/1yuaPKLDvhJNXMF1ubsOOm5kE2_6dvCxHowBQIDs0KdU)
- [2020 가상 개발자 서밋 2 회의록](https://docs.google.com/document/d/1vhXKpCNY0k2cbm0g10uM2msXoMoH8CTwrg_dyqsFUKo)
- [2020 가상 개발자 서밋 3 회의록](https://docs.google.com/document/d/18Jbl5LC_FPLqCqU12qY8XpjVMJLCtGt-ykbyAhYXcIc)
- [2020 가상 개발자 서밋 4 회의록](https://docs.google.com/document/d/1_60pplXWF1R-utJtswJYFf8F9HBAJdDS5x4Lv9CgAJ8)
- [2020 가상 개발자 서밋 5 회의록](https://docs.google.com/document/d/1iO1QHRyABaIpc6xXB1oqu91jYL1QQibEpvQqXfQF-WA)
- [2021 가상 개발자 서밋 1 회의록](https://docs.google.com/document/d/10o4gkjgK46MdUHTowpUG_pyeON3Z5k0CbPBqQ211KOE)
- [2021-2024 개발자 서밋 연속 회의록](https://docs.google.com/document/d/11LC3wJcVk00l8w5P3oLQ-m3Y37iom6INAMEu2ZAGIIE)

### 진행자

진행자 역할은 Prometheus 팀이 개발자 서밋을 효과적으로 운영하도록 돕기 위해 만들어졌습니다. 이는 순환하는 역할(회의마다 바뀜)이며, 책임은 서밋의 여러 단계에 걸쳐 있습니다.

#### 서밋 전

서밋 전에 진행자의 주요 목표는 가장 많은 표를 받은 주제의 관심 당사자들이 서밋에 참석할 수 있도록 하면서 Prometheus 팀이 안건과 논의할 주제를 정하도록 돕는 것입니다. 다음 작업을 제안합니다.

- 회의 2~3일 전에 공개 커뮤니티 채널에 알림을 보내, 사람들에게 안건 주제를 추가하도록 초대하고 Prometheus 팀 멤버와 유지 관리자에게 논의하고 싶은 주제에 투표하도록 요청합니다.
- 회의 하루 전에 가장 많은 표를 받은 "주제 소유자"에게 연락하여 서밋에 참석할 수 있는지 확인합니다.

#### 서밋 중

서밋 중에 진행자는 회의가 순조롭게 진행되고 필요할 때 합의에 도달하도록 합니다. 다음 작업을 제안합니다.

- 제시간에 회의를 시작합니다. 회의 관리자 권한에는 `@prometheus.io` 계정을 사용합니다.
- 녹화를 시작하고 행동 강령이 적용됨을 언급합니다.
- 투표와 현재 회의에 참석한 사람을 기준으로 논의할 주제를 선택합니다.
- 공유 문서에 기록을 하거나 기록할 자원봉사자를 찾습니다.
- 논의가 진전되지 않거나 주제에서 벗어날 때 전략적으로 개입합니다.
- 필요할 때 합의를 요청합니다.

#### 서밋 후

회의가 끝나면 진행자의 마지막 작업은 Prometheus 팀 메일링 리스트로 이메일을 보내 다음 서밋의 새 진행자를 찾는 것입니다.
