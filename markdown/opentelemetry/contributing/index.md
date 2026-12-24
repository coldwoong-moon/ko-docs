<!-- 원문: https://opentelemetry.io/docs/contributing/ | OpenTelemetry 1.46.2 | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 기여하기

## 관심을 가져 주어 고맙다! {#관심을-가져-주어-고맙다}

오픈텔레메트리 기여에 관심을 가져 주어 고맙다. 기여자는 오픈텔레메트리를 지속시키는 데 도움을 주며, 모든 기여는 커뮤니티 전체를 위해 프로젝트를 더 좋게 만드는 데 도움이 된다.

시작하는 데 도움이 되는 몇 가지 조언은 다음과 같다.

- **필요에 의해 기여해도 된다:** 정기적으로 기여하는 사람들에게 감사하지만, 컬렉터에서 버그를 발견했거나 팀에 필요한 기능을 개발하고 싶은 경우처럼 필요에 의해 기여해도 괜찮다.

- **빈틈을 발견했는가? 그것도 기여다:** 오픈텔레메트리는 큰 프로젝트이며, 기여자와 메인테이너가 최선을 다하더라도 문서와 기능의 빈틈은 피할 수 없다. 빈틈을 발견했다면 이슈를 등록하거나 수정 사항을 제출하는 것도 의미 있는 기여다.

- **응답 시간은 다를 수 있다:** 기여자와 메인테이너는 자신의 개인 시간에 오픈텔레메트리 작업을 하는 경우가 많고, 여러 가지 일을 동시에 처리하는 경우가 흔하다. 바로 답변을 받지 못하더라도 실망하지 않는다.

- **OTel 전문가일 필요는 없다:** 이미 가지고 있는 기술과 직업적 배경 자체가 유용하다. SRE, DevRel 종사자, 영어가 모국어가 아닌 사람들은 모두 프로젝트에 적극적으로 도움이 되는 다양한 관점을 가져온다.

### <i class='far fa-exclamation-triangle text-warning '></i> 처음 기여하는가? {#first-time-contributing}

- 다음 레이블이 있는 **[이슈를 선택한다][Choose an issue]**.
    - [Good first issue](https://github.com/open-telemetry/opentelemetry.io/issues?q=state%3Aopen%20label%3A%22good%20first%20issue%22)
    - [Help wanted](https://github.com/open-telemetry/opentelemetry.io/issues?q=state%3Aopen%20label%3A%22help%20wanted%22)

    !!! warning "이슈를 할당하지 않는다"

        확정된 멘토링 또는 온보딩 과정의 일부가 아닌 한, [오픈텔레메트리 조직](https://github.com/open-telemetry)에 아직 기여한 적이 없는 사람에게는 **이슈를 할당하지 *않는다***.

        [org]: https://github.com/open-telemetry


- 자신의 **경험**과 OpenTelemetry에 대한 **이해** 수준에 맞는 [이슈를 고른다][choose an issue]. 자신의 역량을 넘어서는 이슈는 피한다.

- [생성형 AI 기여 정책](https://opentelemetry.io/docs/contributing/pull-requests#using-ai)을 읽는다.

- [#opentelemetry-new-contributors](https://cloud-native.slack.com/archives/C09H3MNMBQV) Slack 채널에 참여하여 개발 예절을 배우고 다른 신규 기여자와 교류한다.

- 다른 이슈나 더 큰 변경 작업을 하고 싶은가? [먼저 메인테이너와 논의한다][Discuss it with maintainers first].

[discuss it with maintainers first]: https://opentelemetry.io/docs/contributing/issues/#fixing-an-existing-issue

## 바로 시작하기! {#바로-시작하기}

무엇을 하고 싶은가?

- **오타나 그 밖의 간단한 수정**을 하려면 [GitHub를 사용하여 콘텐츠 제출하기](https://opentelemetry.io/docs/contributing/pull-requests/#changes-using-github)를 참고한다.
- 홈페이지 공지를 추가하거나 업데이트하려면 [홈페이지 공지](https://opentelemetry.io/site/build/announcements/)를 참고한다.
- 더 큰 기여를 하려면 다음 페이지부터 시작하여 이 섹션의 페이지를 읽는다.
    - [사전 요구 사항][Prerequisites]
    - [이슈][Issues]
    - [콘텐츠 제출하기][Submitting content]

[Prerequisites]: https://opentelemetry.io/docs/contributing/prerequisites/
[Submitting content]: https://opentelemetry.io/docs/contributing/pull-requests/

## 무엇에 기여할 수 있는가? {#무엇에-기여할-수-있는가}

오픈텔레메트리는 참여할 수 있는 방법이 많은 큰 프로젝트다. 문서는 하나의 진입점이지만, 유일한 진입점은 결코 아니다.

### 문서 {#문서}

오픈텔레메트리 문서 기여자는 다음을 할 수 있다.

- 기존 콘텐츠를 개선하거나 새 콘텐츠를 작성한다.
- [블로그 글](https://opentelemetry.io/docs/contributing/blog/)이나 사례 연구를 제출한다.
- [오픈텔레메트리 레지스트리](https://opentelemetry.io/ecosystem/registry/)에 추가하거나 업데이트한다.
- 사이트를 빌드하는 코드를 개선한다.

이 섹션의 페이지는 오픈텔레메트리 **문서**에 기여하는 방법을 설명한다.

### 코드 기여 {#코드-기여}

오픈텔레메트리 프로젝트에 코드를 기여하는 방법에 대한 지침은 커뮤니티의 [오픈텔레메트리 신규 기여자 가이드][OpenTelemetry New Contributor Guide]를 참고한다. 언어별 구현, 컬렉터, 컨벤션을 위한 모든 [OTel 저장소](https://github.com/open-telemetry)에는 해당 프로젝트에 맞는 기여 가이드가 있다.

코드 기여를 가볍게 시작해 보고 싶다면 [OTel 데모](https://github.com/open-telemetry/opentelemetry-demo)가 좋은 출발점이다. 이 데모에는 여러 언어로 작성된 15개 이상의 서비스가 있어, 실제 분산 시스템 전반에서 계측이 실무적으로 어떻게 작동하는지 구체적으로 느낄 수 있다.

### SIG 참여 {#sig-참여}

SIG(Special Interest Group)에 참여하는 것은 OTel에 기여하는 가장 효과적인 방법 중 하나다. SIG는 언어별 SDK, 컬렉터, 최종 사용자, 기여자 경험 등 프로젝트의 특정 영역에 집중한다.

SIG 참여는 다음과 같은 도움이 된다.

- 오픈텔레메트리 프로젝트의 더 작고 집중된 영역에서 현재의 우선순위를 파악할 수 있다.
- 메인테이너, 승인자, 다른 기여자와 교류할 수 있다.
- 자신의 주제를 가져와 프로젝트의 방향을 결정하는 데 도움을 줄 수 있다.

[OTel 커뮤니티 저장소](https://github.com/open-telemetry/community#specification-sigs)에는 활동 중인 모든 SIG가 일정 초대 및 Slack 채널 링크와 함께 나열되어 있다.

### 커뮤니티 {#커뮤니티}

OTel에 기여한다고 해서 코드나 문서 작성에만 국한되는 것은 아니다. 다음과 같은 일도 할 수 있다.

- SIG 회의에서 회의록 작성을 자원한다.
- KubeCon의 OpenTelemetry Contributor Day 같은 커뮤니티 행사를 조직하는 데 도움을 준다.
- 다양한 언어를 사용하는 개발자가 OTel을 이용할 수 있도록 [현지화 작업](https://opentelemetry.io/docs/contributing/localization/)에 기여한다.
- 실무자로서의 경험을 공유하여 [최종 사용자 SIG](https://cloud-native.slack.com/archives/C01RT3MSWGZ)에 참여하거나, [OTel Me](https://www.youtube.com/playlist?list=PLVYDBkQ1TdywIl9xKEo5_u7zlwY38dW43)와 [OTel in Practice](https://www.youtube.com/playlist?list=PLVYDBkQ1TdyxKgdGE4ThYLkNRCuLLYy9x) 같은 커뮤니티 팟캐스트에 기여한다.

[choose an issue]: https://opentelemetry.io/docs/contributing/issues/#fixing-an-existing-issue
[issues]: https://opentelemetry.io/docs/contributing/issues/
[OpenTelemetry New Contributor Guide]: https://github.com/open-telemetry/community/blob/main/guides/contributor
