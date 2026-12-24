<!-- 원문: https://prometheus.io/docs/practices/the_zen/ | Prometheus 3.17.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Prometheus의 선(禪)

**Prometheus의 선(The Zen of Prometheus)** 은 Prometheus를 사용해 애플리케이션을 계측하고 관용적인 경보를 작성하기 위한, 초보자에게 친숙한 핵심 가치와 지침의 모음입니다.
이 문서는 Prometheus 커뮤니티가 유지 관리하도록 의도되었습니다. 자유롭게 [기여](https://github.com/prometheus/docs)해 주세요.

## 먼저 계측하고 질문은 나중에

개발 중에는 나중에 어떤 질문을 해야 할지 결코 알 수 없습니다. 소프트웨어에는 좋은 계측이 필요하며, 이는 선택 사항이 아닙니다. 레이블 없는 메트릭은 저렴합니다. 아낌없이 사용하되, 레이블을 추가할 때는 [카디널리티](#cardinality-matters)에 유의하세요.

첫 번째이자 가장 중요한 규칙입니다. 한 가지만 기억해야 한다면 이것을 기억하세요. 모든 것을 계측하세요.

## 사용자가 중요하게 여기는 것을 측정하기

사용자가 데이터베이스 서버가 중단되었는지 신경 쓸까요? CPU 포화를 신경 쓸까요? 그렇습니다. 하지만 직접적으로는 아닙니다. 사용자는 자신이 경험하는 것을 중요하게 여깁니다. 요청한 페이지에 접근할 수 있는지, 결과가 최신인지를 중요하게 여깁니다. 지연 시간과 가용성의 관점에서 생각하세요. [SLO](https://landing.google.com/sre/sre-book/chapters/service-level-objectives/)가 계측과 [경보](#if-you-can-graph-it-you-can-alert-on-it)를 이끌게 하세요.

[RED](https://grafana.com/blog/2018/08/02/the-red-method-how-to-instrument-your-services/), [USE](http://www.brendangregg.com/usemethod.html), [네 가지 골든 시그널](https://landing.google.com/sre/sre-book/chapters/monitoring-distributed-systems/#xref_monitoring_golden-signals)은 시작하는 데 도움이 되는 잘 알려진 프레임워크입니다.

데이터베이스 가용성과 CPU 포화 같은 내부 메트릭도 여전히 측정해야 합니다. 이를 문제 해결과 용량 계획에 사용하세요.

```text
Use causal metrics to answer why something is broken.
```

## 레이블은 새로운 계층 구조

**레이블은 새로운 계층 구조**이면서도 더 강력하고 유연합니다. 레이블은 Prometheus를 강력하게 만드는 요소입니다. 레이블을 사용하면 나중에 측정값을 그룹화하고 집계할 수 있습니다. 레이블로 데이터를 자유롭게 자르고 나누세요. [먼저 계측하고 질문은 나중에](#instrument-first-ask-questions-later)를 기억하고 가능한 한 많은 맥락을 제공하세요.
그러나 *레이블은 주의해서 사용해야* 합니다. 아래 설명을 참고하세요.

## 누락된 메트릭 피하기

무언가가 발생할 때까지 존재하지 않는 시계열은 다루기 어렵습니다. 이를 피하려면 존재할 수 있음을 미리 알고 있는 모든 시계열에 대해 0을 내보내세요. 깨진 대시보드와 잘못 발생하는 경보를 막기 위해 메트릭을 0 값으로 초기화하세요. 더 자세한 설명은 [Existential issues with metrics](https://www.robustperception.io/existential-issues-with-metrics)를 확인하세요.

레이블이 시계열을 만든다는 점을 기억하고, 사용할 것으로 예상하는 레이블로 메트릭을 초기화하세요. 클라이언트 라이브러리는 어떤 레이블을 갖게 될지 알 수 없습니다.

## 카디널리티는 중요하다

고유한 레이블 집합마다 새 시계열이 만들어집니다. 레이블은 주의해서 사용하고 무엇을 넣는지 조심하세요. 카디널리티 폭발을 피하세요. 한정되지 않은 레이블은 Prometheus를 터뜨립니다. 레이블은 차원 간에 곱셈으로 늘어난다는 점을 명심하세요.

```text
Prometheus performance almost always comes down to one thing: label cardinality.
```

[카디널리티가 핵심이다](https://www.robustperception.io/cardinality-is-key)라는 점을 항상 기억하세요.

## 이름 짓기는 어렵다

메트릭 이름은 작업 안에서 단일한 의미를 가져야 하며, 이상적으로는 여러 작업에서도 같은 의미를 가져야 합니다(`process_cpu_seconds_total`처럼).

*선호보다 규칙을 존중하세요*. 규칙은 누구도 가장 좋아하는 것은 아니지만, 모두가 좋아하는 것입니다. 자세한 세부 사항은 [이름 짓기](naming.md) 문서를 참고하세요.

## 카운터는 최고, 게이지는 별로

원시 카운터를 노출하고 `rate()`와 `increase()`로 Prometheus가 비율을 도출하게 하세요. 타깃에서 비율을 미리 계산하지 마세요. 정보를 버리는 일입니다. [먼저 계측하고 질문은 나중에](#instrument-first-ask-questions-later)를 기억하세요.

물론 게이지가 필요한 곳도 있습니다. 온도, 디스크 사용률, 큐 깊이처럼 셀 것이 전혀 없는 주기적인 측정에 사용하세요. 그러나 무언가가 오직 증가하기만 한다면 카운터로 만드세요.

집계를 위한 메트릭을 추가하지 마세요. PromQL이 대신해 줄 수 있습니다.

## 먼저 rate, 그다음 집계

[카운터 재설정](https://www.robustperception.io/how-does-a-prometheus-counter-work)에 주의하세요.
    [Rate then sum, never sum then rate](https://www.robustperception.io/rate-then-sum-never-sum-then-rate)에서 말하는 것과 같습니다.
    경험칙으로, 카운터의 값에 안전하게 직접 적용할 수 있는 수학 연산은 `rate`, `irate`, `increase`, `resets`뿐입니다. 그 밖의 것은 문제를 일으킵니다.

## 로그로 남길 수 있으면 메트릭도 둘 수 있다

로그는 문제 해결에 매우 중요한 경우가 많지만 메트릭도 똑같이 가치 있습니다. 문제 해결 과정은 보통 서로 다른 신호 사이를 오갑니다. 무슨 일이 일어나고 있는지 이해하는 데 메트릭이 갖는 가치를 과소평가하지 마세요.

이벤트를 로그로 남길 때마다 넓은 범주별로 세는 것을 고려하세요. 비용이 적게 들고, 높아진 오류율에 대한 경보와 무슨 일이 일어나고 있는지에 대한 개요를 제공합니다. 레이블 없는 메트릭은 저렴하다는 점을 기억하고 카운터를 아낌없이 곳곳에 두세요.

## 네이티브 히스토그램은 거의 항상 클래식 히스토그램보다 낫다

[네이티브 히스토그램](https://prometheus.io/docs/specs/native_histograms/)은 클래식 히스토그램의 버킷 레이아웃 문제를 해결합니다. 미리 정의된 경계가 필요 없고, 해상도를 동적으로 조정하며, 빈 버킷에 비용이 들지 않는 희소 표현을 사용합니다. 계측 라이브러리나 OTel이 이를 지원한다면 새로운 계측에는 네이티브 히스토그램을 선호하세요.

클래식 히스토그램에서 올바른 버킷 레이아웃을 만드는 것은 하나의 기술입니다. 관측값의 유용성과 경보의 정확성을 보장하려면 의미 있는 버킷 레이아웃을 고안해야 합니다. 측정하기도 전에 지연 시간에 대해 어느 정도 알고 있어야 하므로 이는 [먼저 계측하고 질문은 나중에](#instrument-first-ask-questions-later)와 충돌합니다. [SLO](https://www.youtube.com/watch?v=X99X-VDzxnw)가 버킷 레이아웃을 이끌게 하고, SLO와 일치하는 경계를 만드세요.

클래식 히스토그램은 내부적으로 레이블이 있는 카운터일 뿐이며 버킷 경계가 레이블로 사용됩니다. 히스토그램에 레이블을 추가할 때는 조심하세요. *레이블은 곱셈으로 늘어나며* [카디널리티는 중요하다](#cardinality-matters)는 점을 기억하세요.

## 그래프로 그릴 수 있으면 경보를 보낼 수 있다

하루 24시간 내내 대시보드를 보고 있을 수는 없습니다. Prometheus는 메트릭, 대시보드, 경보를 통합합니다. PromQL은 모든 Prometheus 경보의 핵심이며, PromQL 쿼리는 대시보드에 있는 모든 그래프의 원천입니다. 활용하세요.

## 실행한다면 경보를 걸어야 한다

*최소한* 타깃의 존재 여부와 건강 상태에 대한 경보는 항상 두세요. 관측하거나 조치할 수 없는 것에는 의존할 수 없습니다.

누락되거나 비정상인 타깃을 피하세요. Prometheus는 각 타깃에 대해 `up` 메트릭을 자동으로 생성합니다. 활용하세요.

## 경보는 긴급하고, 중요하고, 조치할 수 있고, 실제여야 한다

[경보는 긴급하고, 중요하고, 조치할 수 있고, 실제여야 합니다](https://www.robustperception.io/when-to-alert-with-prometheus). 말 그대로입니다.

그리고 경보를 과도하게 보내지 마세요. 경보 피로는 실제로 존재합니다.

## 호출에는 증상 기반 경보, 문제 해결에는 원인 기반 경보

[사용자가 중요하게 여기는 것을 측정하기](#measure-what-users-care-about)와 비슷하게, *정말로* 중요한 것에 대해 경보를 보내세요. 사용자가 알아차리지 못하는 한 CPU가 포화 상태인지는 중요하지 않습니다. [SLO](https://www.youtube.com/watch?v=X99X-VDzxnw)가 경보를 이끌게 하세요.

모든 경보가 누군가를 호출해야 하는 것은 아닙니다. 원인 기반 경보가 누군가를 깨워서는 안 됩니다. 필요할 때 확인하거나 여유 있을 때 일괄 처리하도록 대시보드나 티켓 큐로 보내야 합니다. 호출은 사용자에게 미치는 영향을 나타내는 증상 기반 경보에만 사용하세요.

더 많은 맥락은 [My Philosophy on Alerting](https://docs.google.com/document/d/199PqyG3UsyXlwieHaqbGiWVa8eMWi8zzAn0YfcApr8Q/edit)을 참고하세요.

## 제발 5분만 더

Prometheus 경보 규칙에서는 경보가 발생하기 전에 조건이 얼마나 오래 참이어야 하는지 결정하는 `for` 기간을 지정할 수 있습니다. 지정하지 않으면 단 한 번의 스크레이프 실패로도 경보가 발생할 수 있습니다. 허용 오차가 필요합니다. 경험칙으로, 달리 할 특별한 이유가 없다면 최소 5분을 사용하세요. 자세한 내용은 [Setting Thresholds on Alerts](https://www.robustperception.io/setting-thresholds-on-alerts)를 확인하세요.

## 맥락이 왕이다

경보에 공통적이고 유용한 레이블을 보존하세요. 라우팅과 사일런스에 가장 유용합니다.

이 아이디어는 [The Zen of Go](https://the-zen-of-go.netlify.app), [Go Proverbs](https://go-proverbs.github.io/), [The Zen of Python](https://zen-of-python.info/)에서 영감을 받았습니다.

**귀중한 아이디어로 기여해 주신 다른 모든 분께 깊이 감사드립니다.**

초기 규칙은 커뮤니티의 여러 출처에서 모았습니다. 예를 들면 [Björn Rabenstein](https://github.com/beorn7)의 [Prometheus Proverbs](https://www.youtube.com/watch?v=TwH3KXKbJqM), [Julius Volz](https://github.com/juliusv)의 [Best Practices and Beastly Pitfalls](https://www.youtube.com/watch?v=_MNYuTNfTb4), [Bartek Plotka](https://github.com/bwplotka)와 [Kemal Akkoyun](https://github.com/kakkoyun)의 [Patterns for Instrumenting Your Go Services](https://www.youtube.com/watch?v=LU6D5cNeHks), [Simon Pasquier](https://github.com/simonpasquier)의 [Instrumenting Applications and Alerting with Prometheus](https://www.youtube.com/watch?v=sHKWD8XnmmY), [Brian Brazil](https://github.com/brian-brazil)의 [Robust Perception 블로그](https://www.robustperception.io/blog)입니다.

## 추가 자료

이러한 규칙을 따르면 커뮤니티 도구의 이점을 누릴 수 있습니다.

- [Monitoring Mixins](https://monitoring.mixins.dev/) - 흔히 쓰이는 서비스를 위한 재사용 가능한 대시보드와 경보
