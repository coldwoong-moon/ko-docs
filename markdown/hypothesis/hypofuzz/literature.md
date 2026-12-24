<!-- 원문: https://hypothesis.readthedocs.io/en/latest/hypofuzz/literature.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# 관련 연구

HypoFuzz는 소프트웨어 테스트와 검증에 관한 폭넓은 연구와 실무를 기반으로 하며 그로부터 영감을 받았습니다. 이 페이지는 그 문헌 가운데 일부를 골라 요약하고 논평하며, 어떤 의미에서 Python 속성 기반 테스트 퍼징의 선행 연구에 해당하는 논문에 초점을 맞춥니다.

팁

[HypoFuzz가 동작하는 모습을 여기에서 확인하세요!](https://hypothesis.readthedocs.io/en/latest/example-dashboard/)

## 퍼징 배경 지식

퍼저는 일반적으로 두 범주로 나눌 수 있습니다.

1. *생성형(generational)* 퍼저는 난수 생성기로 여러 선택지를 고르면서 새로운 입력을 처음부터 생성합니다. 단위 테스트에서 난수를 사용하는 가장 단순한 경우부터 CSmith [[YCER11](#id113 "Xuejun Yang, Yang Chen, Eric Eide, and John Regehr. Finding and understanding bugs in c compilers. In Proceedings of the 32nd ACM SIGPLAN Conference on Programming Language Design and Implementation, PLDI '11, 283–294. New York, NY, USA, 2011. Association for Computing Machinery. URL: https://www.cs.utah.edu/~regehr/papers/pldi11-preprint.pdf, doi:10.1145/1993498.1993532.")] 같은 매우 정교한 도구까지 모두 여기에 해당합니다.
2. *변이형(mutational)* 퍼저는 알려진 입력을 변이시켜 새로운 입력을 만들고, 흥미로운 예제를 알려진 입력의 ‘풀’에 추가합니다. 그레이박스 변이형 퍼저는 이전에 퍼징한 적 없는 C 코드라면 거의 어디서나 보안 취약점을 안정적으로 찾아내지만, 의미상의 버그나 보안과 무관한 버그를 찾는 데 적용되는 일은 드뭅니다.

Hypothesis는 혼합 방식을 취합니다. (주로) 생성형 퍼징으로 실패하는 예제를 찾은 다음, 내부 표현을 변이시키고 재생하여 최소 실패 예제를 찾습니다. HypoFuzz는 더 영리한 방식을 취합니다. 변이 기반 예제 생성을 활용하고, 1초 이내에 끝나는 단위 테스트에는 비용이 너무 큰 다양한 계측을 실행하며, 학습하는 대로 테스트 함수마다 퍼징 로직을 조정합니다. 이에 관해서는 아래에서 더 설명합니다.

*The Fuzzing Book* [[ZGBohme+19](#id67 "Andreas Zeller, Rahul Gopinath, Marcel Böhme, Gordon Fraser, and Christian Holler. The fuzzing book. In The Fuzzing Book. Saarland University, 2019. URL: https://www.fuzzingbook.org/ (visited on 2019-09-09 16:42:54+02:00).")]은 이 분야를 소개하고 개괄하는 훌륭한 책입니다. 아래에서 인용하는 논문 상당수는 HypoFuzz 같은 퍼저를 *구현*하지 않는 한 관련이 없을 수 있지만, 이 책은 소프트웨어 테스트에 관여하는 누구에게나 훌륭한 자료입니다.

### Fuzz / Fuzz Revisited / Fuzz 2020

[퍼징에 관한 Bart Miller의 선구적인 연구](https://pages.cs.wisc.edu/~bart/fuzz/)는 이 분야를 정의했고, 아무 유도 없는 무작위 퍼징이 무서울 정도로 잘 동작함을 증명했습니다. 1990년 [[MFS90](#id74 "Barton P. Miller, Louis Fredriksen, and Bryan So. An empirical study of the reliability of unix utilities. Commun. ACM, 33(12):32–44, December 1990. URL: http://www.paradyn.org/papers/fuzz.pdf, doi:10.1145/96267.96279.")]부터 1995년 [[MKL+98](#id75 "Barton Miller, David Koski, Cjin Lee, Vivekananda Maganty, Ravi Murthy, Ajitkumar Natarajan, and Jeff Steidl. Fuzz revisited: a re-examination of the reliability of unix utilities and services. 1998. URL: http://www.paradyn.org/papers/fuzz-revisited.pdf.")]까지, 그리고 2020년 [[MZH20](#id76 "Barton P. Miller, Mengxiao Zhang, and Elisa R. Heymann. The relevance of classic fuzz testing: have we solved this one? 2020. arXiv:2008.06537.")]에도, 이런 단순한 도구로 잡을 수 있는 버그는 시대를 초월해 존재하는 듯합니다. 안타깝게도 이런 도구가 매우 느리게 도입된다는 점도 마찬가지입니다. 이 문장을 읽고 있다면 테스트 기술에 대해 남다른 (그리고 훌륭한!) 안목이 있는 것입니다.

### AFL (클래식)

[허공에서 JPEG 꺼내기](https://lcamtuf.blogspot.com/2014/11/pulling-jpegs-out-of-thin-air.html)는 큰 반향을 일으켰습니다. [AFL](https://lcamtuf.coredump.cx/afl/)은 대중적으로 알려진 최초의 퍼저 도구였으며, 인용 수나 벤치마크가 아니라 중요한 버그로 측정되는 그 성공이 이 분야에 다시 활기를 불어넣었습니다.

핵심 통찰은 커버리지 기반 퍼징을 위한 가벼운 계측이 더 화려하지만 느린 기법을 종종 능가한다는 것, 그리고 사용성이 중요하다는 것이었습니다. AFL은 설정이 거의 필요 없고 어떤 프로젝트에나 적용할 수 있는 견고한 설계 덕분에 이전 도구보다 훨씬 널리 도입되었고, 그만큼 영향력도 컸습니다.

2017년부터 [AFL++는 커뮤니티가 유지 보수](https://aflplus.plus/)하고 있으며 [[FMEissfeldtH20](#id77 "Andrea Fioraldi, Dominik Maier, Heiko Eißfeldt, and Marc Heuse. Afl++ : combining incremental steps of fuzzing research. In 14th USENIX Workshop on Offensive Technologies (WOOT 20). USENIX Association, August 2020. URL: https://www.usenix.org/system/files/woot20-paper-fioraldi.pdf.")], 다양한 버그 수정과 패치, 추가 기능을 갖추고 있습니다. 그중 상당수를 아래에서 다룹니다.

### LibFuzzer

[LibFuzzer](https://llvm.org/docs/LibFuzzer.html)는 전체 바이너리가 아니라 함수를 대상으로 하며, 일반적으로 프로세스 안에서 실행됩니다. [Hypothesis의 .fuzz_one_input](../how-to/external-fuzzers.md) 함수는 `LLVMFuzzOneInput` 진입점에서 직접 영감을 받았습니다. 다만 Hypothesis 테스트는 [구조화된 퍼징](https://github.com/google/fuzzing/blob/master/docs/structure-aware-fuzzing.md)을 훨씬 더 정교하게 지원합니다.

## 속성 기반 테스트

속성 기반 테스트(PBT)가 개념적으로 퍼징과 관련 있다는 말은 흔히 나옵니다. 예를 들어 Dan Luu의 [AFL + QuickCheck = ?](https://danluu.com/testing/)나 Nelson Elhage의 [Property-Based Testing Is Fuzzing](https://blog.nelhage.com/post/property-testing-is-fuzzing/), [Property Testing Like AFL](https://blog.nelhage.com/post/property-testing-like-afl/)을 참고하세요. *차이점*에 관한 글로는 David MacIver의 [What is Property-Based Testing](https://hypothesis.works/articles/what-is-property-based-testing/)을 참고하세요.

Hypothesis의 핵심은 사실 구조를 인식하는 블랙박스 퍼저이며, HypoFuzz 자체는 물론 공유하는 IR 계층 위에 만든 그레이박스 퍼저입니다. HypoFuzz는 세 가지 점에서 전통적인 퍼저와 다릅니다.

1. HypoFuzz는 대부분의 퍼저보다 훨씬 많은 대상을 다루도록 설계되었습니다. 단일 바이너리가 아니라 *테스트 스위트*를 대상으로 합니다.
2. 속성 기반 테스트를 퍼징하므로 HypoFuzz는 비정상 종료뿐 아니라 의미상의 오류를 찾으며, 유효한 입력의 일부에서만 성립해야 하는 속성도 확인할 수 있습니다.
3. 개발 주기에 맞춰 개발자가 사용하도록 설계되었습니다. 그래서 코드가 출시되기 *전에* 버그를 잡습니다.

### Hypothesis

Hypothesis [[MHDC19](#id63 "David MacIver, Zac Hatfield-Dodds, and Many Contributors. Hypothesis: a new approach to property-based testing. Journal of Open Source Software, 4(43):1891, 2019. URL: https://doi.org/10.21105/joss.01891, doi:10.21105/joss.01891.")]는 모든 테스트 케이스를 바이트열로 표현하는 방식을 중심으로 구현되어 있습니다. 모든 “전략”(데이터 생성기)은 PRNG로 무작위 인스턴스를 투명하게 생성하거나, PRNG 스트림 대신 기록된 바이트열을 넣어 과거의 테스트 케이스를 재생할 수 있습니다.

[[MD20](#id64 "David R. MacIver and Alastair F. Donaldson. Test-Case Reduction via Test-Case Generation: Insights from the Hypothesis Reducer (Tool Insights Paper). In Robert Hirschfeld and Tobias Pape, editors, 34th European Conference on Object-Oriented Programming (ECOOP 2020), volume 166 of Leibniz International Proceedings in Informatics (LIPIcs), 13:1–13:27. Dagstuhl, Germany, 2020. Schloss Dagstuhl–Leibniz-Zentrum für Informatik. URL: https://drops.dagstuhl.de/opus/volltexte/2020/13170, doi:10.4230/LIPIcs.ECOOP.2020.13.")]은 이 IR 계층의 설계, 특히 이 계층이 어떻게 효율적인 테스트 케이스 축소와 정규화를 가능하게 하는지를 더 깊이 다룹니다. 이는 중복이 제거된 최소 실패 예제를 보고하는 핵심이며, 퍼저를 훨씬 더 생산적으로 (그리고 덜 답답하게) 사용할 수 있게 합니다.

IR 계층은 목표 지향 속성 기반 테스트 [[LoscherS17](#id65 "Andreas Löscher and Konstantinos Sagonas. Targeted property-based testing. In Proceedings of the 26th ACM SIGSOFT International Symposium on Software Testing and Analysis, ISSTA 2017, 46–56. New York, NY, USA, 2017. Association for Computing Machinery. URL: https://proper-testing.github.io/papers/issta2017.pdf, doi:10.1145/3092703.3092711.")] 같은 다른 기법을 지원하는 깔끔하고 보편적인 인터페이스로서도 매우 유용함이 입증되었습니다. 설정을 거저 자동화([[LoscherSagonas18](#id66 "A. Löscher and K. Sagonas. Automating targeted property-based testing. In 2018 IEEE 11th International Conference on Software Testing, Verification and Validation (ICST), volume, 70-80. 2018. URL: https://proper-testing.github.io/papers/icst2018.pdf, doi:10.1109/ICST.2018.00017.")])할 수 있고, 덤으로 다차원 최적화까지 지원합니다. 자세한 내용은 [`hypothesis.target()`](../reference/api.md#hypothesis.target "hypothesis.target")을 참고하세요.

### 테스트 케이스 축소를 통한 ‘퍼저 길들이기’

Hypothesis는 고유한 예외 타입과 위치마다 [축소](https://blog.trailofbits.com/2019/11/11/test-case-reduction/)되고 정규화된 [[GHK17](#id71 "Alex Groce, Josie Holmes, and Kevin Kellar. One test to rule them all. In Proceedings of the 26th ACM SIGSOFT International Symposium on Software Testing and Analysis - ISSTA 2017. ACM Press, 2017. URL: https://agroce.github.io/issta17.pdf, doi:10.1145/3092703.3092704.")] 실패 입력을 하나만 제시하므로, HypoFuzz는 [퍼저 길들이기 문제](https://blog.regehr.org/archives/925) [[CGZ+13](#id68 "Yang Chen, Alex Groce, Chaoqiang Zhang, Weng-Keen Wong, Xiaoli Fern, Eric Eide, and John Regehr. Taming compiler fuzzers. In Proceedings of the 34th ACM SIGPLAN Conference on Programming Language Design and Implementation, PLDI '13, 197–208. New York, NY, USA, 2013. Association for Computing Machinery. URL: http://www.cs.utah.edu/~regehr/papers/pldi13.pdf, doi:10.1145/2491956.2462173.")]를 대체로 피합니다.

### ‘전략’은 구조화된 퍼징을 위해 설계된 파서 콤비네이터입니다

Hypothesis 사용자는 “전략”을 조합해 테스트 함수에 허용되는 입력을 지정합니다. 전략은 내부적으로 PRNG 바이트열이나 재생된 바이트열을 유효한 데이터로 파싱하는 데 쓰입니다. 사용자는 테스트 대상 코드를 포함한 임의의 코드로 전략을 조합할 수 있습니다. 원칙적으로는 이 때문에 문법에 제한이 없어지지만, 구조는 보통 다루기 쉽습니다([자세한 내용은 여기를 참고하세요](https://github.com/HypothesisWorks/hypothesis/blob/master/guides/strategies-that-shrink.rst)).

전략은 또한 사용자가 정의한 필터가 없다면 대부분의 무작위 바이트열을 유효한 예제로 파싱할 수 있도록 설계되어 있어, 생성형과 변이형을 혼합한 퍼저를 지원하기 쉽습니다.

일부 전략은 [스웜 테스트](https://blog.regehr.org/archives/591) [[GZE+12](#id72 "Alex Groce, Chaoqiang Zhang, Eric Eide, Yang Chen, and John Regehr. Swarm testing. In Proceedings of the 2012 International Symposium on Software Testing and Analysis, ISSTA 2012, 78–88. New York, NY, USA, 2012. Association for Computing Machinery. URL: https://www.cs.utah.edu/~regehr/papers/swarm12.pdf, doi:10.1145/2338965.2336763.")]도 사용합니다. 스웜 테스트는 사용자의 개입 없이 생성되는 “이상한” 예제의 다양성을 높여 줍니다. 이 기법과 [다른 기법들](https://blog.regehr.org/archives/1700)의 사용을 늘리는 것은 Hypothesis에서 진행 중인 프로젝트입니다.

### 다른 속성 기반 퍼저

#### (Java) junit-quickcheck + JQF + Zest + RLCheck

`junit-quickcheck` 라이브러리에서 출발한 [JQF](https://github.com/rohanpadhye/JQF) [[PLS19](#id92 "Rohan Padhye, Caroline Lemieux, and Koushik Sen. JQF: coverage-guided property-based testing in java. In Proceedings of the 28th ACM SIGSOFT International Symposium on Software Testing and Analysis - ISSTA 2019. ACM Press, 2019. URL: https://cs.berkeley.edu/~rohanpadhye/files/zest-issta19.pdf, doi:10.1145/3293882.3339002.")]는 AFL, (유효성 지표를 추가한) Zest [[PLS+19a](#id93 "Rohan Padhye, Caroline Lemieux, Koushik Sen, Mike Papadakis, and Yves Le Traon. Semantic fuzzing with zest. In Proceedings of the 28th ACM SIGSOFT International Symposium on Software Testing and Analysis - ISSTA 2019. ACM Press, 2019. URL: https://people.eecs.berkeley.edu/~rohanpadhye/files/zest-issta19.pdf, doi:10.1145/3293882.3330576.")], PerfFuzz를 비롯한 다양한 퍼징 백엔드로 속성 기반 테스트를 실행하는 인터페이스를 제공합니다.

[RLCheck](https://github.com/sameerreddy13/rlcheck) [[RLPS20](#id94 "Sameer Reddy, Caroline Lemieux, Rohan Padhye, and Koushik Sen. Quickly generating diverse valid test inputs with reinforcement learning. In Proceedings of the 42st International Conference on Software Engineering. IEEE Press, 2020. URL: https://www.carolemieux.com/rlcheck_preprint.pdf.")]는 강화 학습을 사용해 어떤 술어를 만족하는 유효한 입력을 생성하는 블랙박스 퍼저라는 점이 독특합니다. 더 일반적인 입력 기술에 술어로 제약을 표현하는 편이 사용자에게는 더 자연스럽지만, 대부분의 PBT 라이브러리는 받아들일 만한 성능을 위해 구성적인 생성 방식을 요구합니다. 심지어 그것이 매우 직관에 어긋날 때도 그렇습니다.

#### (Rust) proptest + propfuzz + propverify

Rust용 [proptest](https://github.com/AltSysrq/proptest/) 라이브러리는 Hypothesis에서 직접 영감을 받았습니다. 좋은 중간 표현의 힘을 보여 주듯, 최근의 도구들은 이를 기반으로 사용자용 API를 (거의) 그대로 유지하면서 [퍼징](https://github.com/facebookincubator/propfuzz)과 [형식 검증](https://github.com/project-oak/rust-verification-tools)을 모두 제공하려고 시도했습니다.

Hypothesis는 [hypothesis-crosshair](https://pypi.org/project/hypothesis-crosshair/) [대체 백엔드](../extensions.md#alternative-backends)로 기호 실행을 지원하며, 이를 앙상블 방식으로 HypoFuzz에 통합할 계획입니다.

#### (C / C++) TrailofBits의 DeepState, Google의 `fuzztest`

[DeepState](https://github.com/trailofbits/deepstate) [[GG18](#id95 "Peter Goodman and Alex Groce. DeepState: symbolic unit testing for c and c$\mathplus $$\mathplus $. In Proceedings 2018 Workshop on Binary Analysis Research. Internet Society, 2018. URL: https://www.ndss-symposium.org/wp-content/uploads/2018/07/bar2018_9_Goodman_paper.pdf, doi:10.14722/bar.2018.23009.")]는 여러 기호 실행 엔진과 퍼징 엔진에 대한 공통 인터페이스를 제공합니다. Google Test 방식의 API로 테스트를 한 번 작성하면, 다양한 백엔드로 개발 주기의 여러 단계에서 실행할 수 있습니다.

Google의 [fuzztest](https://github.com/google/fuzztest) 라이브러리는 퍼징과 속성 기반 테스트의 간극을 메워 일반 단위 테스트와 나란히 퍼즈 테스트를 작성할 수 있게 하는 도구로 소개됩니다. `fuzztest`는 언제나 커버리지를 지침으로 삼아 실행되지만, (표준적인 퍼징이 아니라) 테스트 작업 흐름의 일부로 사용하도록 설계되었습니다.

#### (Haskell) QuickFuzz

QuickFuzz [[GCMB17](#id96 "Gustavo Grieco, Mart\'ın Ceresa, Agust\'ın Mista, and Pablo Buiras. QuickFuzz testing for fun and profit. Journal of Systems and Software, 134:340–354, December 2017. URL: http://www.cse.chalmers.se/~mista/assets/pdf/jss17.pdf, doi:10.1016/j.jss.2017.09.018.")]는 유서 깊은 QuickCheck [[CH00](#id69 "Koen Claessen and John Hughes. Quickcheck: a lightweight tool for random testing of haskell programs. Proceedings of the Fifth ACM SIGPLAN International Conference on Functional Programming, 2000. URL: https://www.cs.tufts.edu/~nr/cs257/archive/john-hughes/quick.pdf, doi:10.1145/357766.351266.")]와 [Hackage](https://hackage.haskell.org/)의 파일 형식 파서를 사용해 유도 없는 생성형 퍼저를 구현합니다.

#### (Coq) FuzzChick

FuzzChick [[LHP19](#id98 "Leonidas Lampropoulos, Michael Hicks, and Benjamin C. Pierce. Coverage guided, property based testing. Proceedings of the ACM on Programming Languages, 3(OOPSLA):1–29, 2019. URL: https://lemonidas.github.io/pdf/FuzzChick.pdf, doi:10.1145/3360607.")]은 [Coq](https://en.wikipedia.org/wiki/Coq) 정리 증명기용 속성 기반 테스트 라이브러리인 QuickChick [[PHrictcuDenes+15](#id97 "Zoe Paraskevopoulou, Cătălin Hriţcu, Maxime Dénès, Leonidas Lampropoulos, and Benjamin C. Pierce. Foundational property-based testing. In Interactive Theorem Proving, pages 325–343. Springer International Publishing, 2015. URL: https://prosecco.gforge.inria.fr/personal/hritcu/publications/foundational-pbt.pdf, doi:10.1007/978-3-319-22102-1_22.")]의 커버리지 기반 백엔드입니다.

## 변이 연산자

### AFLSmart의 구조 인식 변이

AFLSmart [[PhamBohmeSantosa+19](#id80 "V. Pham, M. Böhme, A. E. Santosa, A. R. Caciulescu, and A. Roychoudhury. Smart greybox fuzzing. IEEE Transactions on Software Engineering, 2019. URL: https://thuanpv.github.io/publications/TSE19_aflsmart.pdf, doi:10.1109/TSE.2019.2941681.")]는 “똑똑한 변이 연산자”를 사용할 것을 제안합니다. 구체적으로는 한 시드 입력의 덩어리를 추가 또는 삭제하거나 다른 입력의 대응하는 덩어리로 교체합니다. 이 방식이 구조를 고려하지 않는 커버리지 기반 퍼징보다 상당히 개선된 결과를 내며, (예상대로) 피드백을 추가하면 블랙박스 생성형 퍼징보다 매우 크게 개선된다는 점을 밝혔습니다.

이들은 입력 문법을 정의하기 위해, 그리고 블랙박스 기준선으로 [“Peach pits”](https://www.peach.tech/products/peach-fuzzer/peach-pits/)를 사용하지만, HypoFuzz는 사용자나 구현자의 추가 작업 없이 Hypothesis 내부의 계측에서 같은 구조 정보를 직접 얻을 수 있습니다. 그렇게 하면 Hypothesis가 [테스트가 실패한 이유를 더 잘 설명하는 방법](https://github.com/HypothesisWorks/hypothesis/issues/3411)도 사실상 거저 얻습니다.

*구조 인식 변이(structure-aware mutation)*는 흔히 *구조 인식 퍼징(structure-aware fuzzing)*이라고 부르는 것(예: [여기](https://github.com/google/fuzzing/blob/master/docs/structure-aware-fuzzing.md))과 다른 기법입니다. 후자는 단순히 고전적인 AFL 등이 구조화된 데이터를 다룰 수 있게 하는 파싱 단계이며, Hypothesis는 잘 조정된 구조 인식 퍼징을 거저 제공합니다.

### 적응형 변이 연산자 선택

[MOpt-AFL](https://github.com/puppet-meteor/MOpt-AFL) [[LJZ+19](#id85 "Chenyang Lyu, Shouling Ji, Chao Zhang, Yuwei Li, Wei-Han Lee, Yu Song, and Raheem Beyah. MOPT: optimized mutation scheduling for fuzzers. In 28th USENIX Security Symposium (USENIX Security 19), 1949–1966. Santa Clara, CA, August 2019. USENIX Association. URL: https://www.usenix.org/system/files/sec19-lyu.pdf.")]은 변이 전략의 효과가 대상에 따라 다르다는 점을 밝히고, 그에 맞춰 변이 로직을 조정하는 적응형 입자 군집 알고리즘을 평가합니다.

[[WJX+22](#id115 "Mingyuan Wu, Ling Jiang, Jiahong Xiang, Yanwei Huang, Heming Cui, Lingming Zhang, and Yuqun Zhang. One fuzzing strategy to rule them all. In 2022 IEEE/ACM 44th International Conference on Software Engineering (ICSE), volume, 1634-1645. 2022. URL: http://zhangyuqun.com/publications/icse2022b.pdf, doi:10.1145/3510003.3510174.")]은 무작위로 선택한 여러 변이 연산자를 한 단계에서 적용하는 “Havoc” 모드를 연구합니다. 이 방식이 일반적으로 연산자를 한 번에 하나씩 적용하는 방식보다 뛰어나며, (비정상성) 멀티 암드 밴딧 방식으로 연산자 가중치를 동적으로 조정하면 추가로 크게 개선된다는 점을 밝혔습니다.

TOFU [[WLR20](#id84 "Zi Wang, Ben Liblit, and Thomas Reps. Tofu: target-oriented fuzzer. 2020. arXiv:2004.14375.")]는 목표까지의 거리에 따라 변이 연산자의 가중치를 바꿉니다. 멀 때는 큰(추가, 삭제, 이어 붙이기 등) 연산을, 가까울 때는 작은(예: 비트 뒤집기) 연산을 선호합니다.

### Inputs from Hell

[[SPH+20](#id105 "Ezekiel Soremekun, Esteban Pavese, Nikolas Havrikov, Lars Grunske, and Andreas Zeller. Inputs from hell: learning input distributions for grammar-based test generation. IEEE Transactions on Software Engineering, PP:1-1, 08 2020. URL: https://publications.cispa.saarland/3167/7/inputs-from-hell.pdf, doi:10.1109/TSE.2020.3013716.")]은 문법에 맞는 입력을 생성하되 한 가지를 비틉니다. 표본에서 여러 생성 선택지가 나타나는 빈도를 관찰해 두면, 이 분포를 *뒤집어* 오히려 비슷하지 않은 입력을 생성할 수 있습니다. 드문 분기를 노리는 기법(아래의 입력 스케줄링)에 일부 포함되기는 하지만, 이 기법에도 시너지 효과가 있을 수 있습니다.

## 입력 스케줄링

### AFLFast, FairFuzz, AlphaFuzz

AFLFast [[BohmePhamRoychoudhury19](#id78 "M. Böhme, V. Pham, and A. Roychoudhury. Coverage-based greybox fuzzing as markov chain. IEEE Transactions on Software Engineering, 45(5):489-506, 2019. URL: https://mboehme.github.io/paper/TSE18.pdf, doi:10.1109/TSE.2017.2785841.")]와 FairFuzz [[LS18](#id79 "Caroline Lemieux and Koushik Sen. Fairfuzz: a targeted mutation strategy for increasing greybox fuzz testing coverage. In Proceedings of the 33rd ACM/IEEE International Conference on Automated Software Engineering, ASE 2018, 475–485. New York, NY, USA, 2018. Association for Computing Machinery. URL: https://www.carolemieux.com/fairfuzz-ase18.pdf, doi:10.1145/3238147.3238176.")]는 어떤 분기는 다른 분기보다 더 높은 비율의 입력으로 커버된다는 점을 관찰했습니다. 예를 들어 유효하지 않은 입력을 거부하는 코드는 대개 과도하게 많이 실행됩니다.

AFL-Fast는 변이시킬 입력을 고를 때 드문 분기를 실행하는 입력 쪽으로 선택을 치우치게 하며, 이전 방식보다 성능이 한 자릿수 이상 개선되고 버그도 더 많이 찾는다는 점을 밝혔습니다. 기술적으로 말하면, 각 입력의 무작위 변이가 각 분기를 커버할 확률을 마르코프 연쇄로 나타낸 뒤 정상 분포의 역수를 선택 가중치로 사용하는 것이 비결입니다.

AlphaFuzz [[ZSZC21](#id114 "Yiru Zhao, Ruiheng Shi, Lei Zhao, and Yueqiang Cheng. Alphafuzz: evolutionary mutation-based fuzzing as monte carlo tree search. CoRR, 2021. URL: https://arxiv.org/abs/2101.00612, arXiv:2101.00612.")]는 변이 연산자가 국소적인 변경을 하는 경향이 있으므로, 각 시드의 계보를 (역시 마르코프 연쇄로) 모델링하면 같은 분기 집합에 도달하는 시드들 사이의 의미적 다양성을 고려하게 되어 AFL-Fast를 더 개선할 수 있다는 점을 관찰했습니다. 하지만 HypoFuzz는 변이 단계가 더 크고 시드를 강하게 축소하고 정규화하므로, 이것이 도움이 될지는 의문입니다.

FairFuzz도 드문 분기의 커버리지를 늘린다는 목표는 같지만, 그 분기에 도달하는 데 필요할 수 있는 입력 영역을 감지해 그 영역의 변이를 비활성화하는 방식을 씁니다. 평가 결과 깊이 중첩된 조건문이 있는 코드에서 커버리지가 눈에 띄게 개선되었으며, 비교 기준선에는 AFL-Fast의 초기 버전이 포함되었습니다(`-explore` 스케줄은 2.33에서 추가되었고 평가에는 2.40을 사용했으며, `-fast` 스케줄이 가장 좋아 보입니다).

### 지향성 퍼징

[AFL-go](https://github.com/aflgo/aflgo) [[BohmePNR17](#id83 "Marcel Böhme, Van-Thuan Pham, Manh-Dung Nguyen, and Abhik Roychoudhury. Directed greybox fuzzing. In Proceedings of the 2017 ACM SIGSAC Conference on Computer and Communications Security, CCS '17, 2329–2344. New York, NY, USA, 2017. Association for Computing Machinery. URL: https://mboehme.github.io/paper/CCS17.pdf, doi:10.1145/3133956.3134020.")] 같은 [지향성 퍼저](https://github.com/strongcourage/awesome-directed-fuzzing)는 목표 위치에 ‘더 가까운’ 입력에 우선순위를 둡니다. 최근에 변경된 코드 경로, 정적 분석이 버그가 생기기 쉽다고 표시한 영역, 비정상 종료를 재현하기 위해 기록된 오류에 나온 함수 등에 집중하는 데 사용할 수 있습니다. TOFU [[WLR20](#id84 "Zi Wang, Ben Liblit, and Thomas Reps. Tofu: target-oriented fuzzer. 2020. arXiv:2004.14375.")]는 입력 구조도 활용하며, AFL-go 대비 -40%의 개선이 상당 부분 이 덕분이라고 주장합니다. [[WZL+20](#id104 "Pengfei Wang, Xu Zhou, Kai Lu, Yingying Liu, and Tai Yue. Sok: the progress, challenges, and perspectives of directed greybox fuzzing. 2020. arXiv:2005.11907.")]은 2020년 중반 기준 지향성 그레이박스 퍼징의 최신 기술을 조사했습니다.

HypoFuzz는 커버되지 않은 분기를 보고하기 위해 가능한 분기를 추적하는 coverage.py에서 제어 흐름 그래프를 얻을 수 있으므로 구현은 간단합니다. 단순함과, 설정을 요구하는 강력함 사이의 절충은 그보다 덜 분명합니다. 처음에는 설정 없이 최근 패치나 [flake8](https://pypi.org/project/flake8/) 등이 표시한 줄을 지향하는 방식에 머무를 생각이지만, 지향적 탐색과 일반적 탐색의 균형을 맞추려면 약간의 조정이 필요할 수 있습니다.

지향성 스웜 테스트 [[AGGC16](#id73 "Mohammad Amin Alipour, Alex Groce, Rahul Gopinath, and Arpit Christi. Generating focused random tests using directed swarm testing. In Proceedings of the 25th International Symposium on Software Testing and Analysis, ISSTA 2016, 70–81. New York, NY, USA, 2016. Association for Computing Machinery. URL: https://rahul.gopinath.org/resources/issta2016/alipour2016focused.pdf, doi:10.1145/2931037.2931056.")]은 조금 다른 접근 방식을 취합니다. 무작위로 생성된 테스트 케이스 가운데 *일부*는 대상 코드를 실행한다고 가정하고, 스웜 구성을 ‘유발’ 기능은 포함하고 ‘억제’ 기능은 제외하는 쪽으로 치우치게 하여 그 비율을 높이는 것을 목표로 합니다.

SyML [[RZD+21](#id116 "Nicola Ruaro, Kyle Zeng, Lukas Dresel, Mario Polino, Tiffany Bao, Andrea Continella, Stefano Zanero, Christopher Kruegel, and Giovanni Vigna. SyML: Guiding Symbolic Execution Toward Vulnerable States Through Pattern Learning, pages 456–468. Association for Computing Machinery, New York, NY, USA, 2021. URL: https://conand.me/publications/ruaro-syml-2021.pdf.")]은 버그가 있다고 알려진 프로그램에서 취약점을 유발하는 경로의 패턴을 학습하고, 학습한 특징이 관련 없는 프로그램에서도 예측력이 있음을 밝혔습니다. 원래는 기호 실행의 경로 폭발을 완화하려는 동기에서 나왔지만 지향성 퍼징에도 똑같이 적용할 수 있어 보이며, 학습할 프로그램(과 버그)이 더 많은 중앙 집중식 플랫폼에서는 상당한 장점이 될 수 있습니다.

### 예측적 퍼징, 스케일링 법칙, 멈출 시점

[Marcel Böhme 박사](https://mboehme.github.io/)는 (AFLfast, AFLsmart, AFLgo를 공동으로 만들었을 뿐 아니라!) 퍼징이 제공할 수 있는 보증을 이해하고 잔여 위험을 정량화하기 위해 퍼저의 동작을 특성화하는 획기적인 연구를 했습니다 [[Bohme19](#id86 "Marcel Böhme. Assurance in software testing: a roadmap. In Proceedings of the 41st International Conference on Software Engineering: New Ideas and Emerging Results, ICSE-NIER '19, 5–8. IEEE Press, 2019. URL: https://arxiv.org/abs/1807.10255, doi:10.1109/ICSE-NIER.2019.00010.")].

[Pythia](https://github.com/mboehme/pythia) [[Bohme18](#id87 "Marcel Böhme. Stads: software testing as species discovery. ACM Trans. Softw. Eng. Methodol., June 2018. URL: https://mboehme.github.io/paper/TOSEM18.pdf, doi:10.1145/3210309.")]는 버그를 찾을 확률의 한계, 최대 커버리지까지의 추정 진행률, 난이도 지표를 비롯한 통계적 예측을 AFL에 추가합니다. 이런 지표는 분명히 사용자에게 흥미로우며, 기댓값이 가장 큰 대상을 스케줄링하여 전체 진행 속도를 최대화하는 데에도 사용할 수 있습니다.

이 스케줄링 통찰을 대상이 아니라 시드에 적용하면 Entropic [[BohmeF20a](#id89 "Marcel Böhme and Brandon Falk. Boosting fuzzer efficiency: an information theoretic perspective. In Proceedings of the ACM European Software Engineering Conference and Symposium on the Foundations of Software Engineering (ESEC/FSE) 2020. Association for Computing Machinery, 2020. URL: https://mboehme.github.io/paper/FSE20.Entropy.pdf.")]이 됩니다. Entropic은 퍼징 대상 프로그램의 동작에 관한 새로운 정보의 발견 속도를 최대화하는 시드에 우선순위를 둡니다. 이는 [기준선 LibFuzzer보다 상당히 개선된 결과](https://www.fuzzbench.com/reports/2020-05-24/index.html)를 보여 주며, 현재 [OSS-Fuzz](https://google.github.io/oss-fuzz/)에서 많이 사용됩니다.

마지막으로 [[BohmeF20b](#id88 "Marcel Böhme and Brandon Falk. Fuzzing: on the exponential cost of vulnerability discovery. In Proceedings of the ACM European Software Engineering Conference and Symposium on the Foundations of Software Engineering (ESEC/FSE) 2020. Association for Computing Machinery, 2020. URL: https://mboehme.github.io/paper/FSE20.EmpiricalLaw.pdf.")]는 퍼저의 경험적 스케일링 법칙을 설명합니다. CPU 시간을 더 쓰면 주어진 버그 집합이나 커버리지를 그에 비례해 더 빨리 찾지만, *새로운* 또는 *추가적인* 버그나 커버리지를 찾으려면 지수적으로 더 많은 계산이 필요합니다. 따라서 아주 많은 대상에 노력을 조금씩 들이는 것은 대체로 가치가 있지만, 한 대상에 계산 자원을 그저 더 쏟아붓는 것은 결국 가치가 제한됩니다. 반면에 충분히 퍼징된 대상에서는 퍼저를 개선하거나 동작을 다양화하는 것이 그만큼 매우 가치 있습니다!

## 시드 선택

### 코퍼스 증류

코퍼스 증류는 큰 초기 코퍼스에서 테스트 대상 코드의 분기를 똑같이 커버하는 적절히 작은 부분집합을 선택하는 기법입니다(사용해 본 적이 있다면 `afl-cmin`이 그것입니다). 전통적으로는 커버리지에 대해서만 정의되지만 다른 지표로도 쉽게 확장할 수 있습니다. 퍼저가 새로 발견했다면 유지했을 입력을 버리지 않게만 하면 됩니다.

[[HGH+19](#id99 "Adrian Herrera, Hendra Gunadi, Liam Hayes, Shane Magrath, Felix Friedlander, Maggi Sebastian, Michael Norrish, and Antony L. Hosking. Corpus distillation for effective fuzzing: a comparative evaluation. 2019. arXiv:1905.13055.")]는 ([인터넷에서 수집](https://security.googleblog.com/2011/08/fuzzing-at-scale.html)하거나 생성형 퍼저로 만든) 일반적으로 훨씬 큰 초기 코퍼스가 주어졌을 때 입력 코퍼스를 설계하는 여러 접근 방식을 평가합니다. 그리고 시드 풀의 입력 개수와 누적 크기를 모두 최소화하면 퍼저 성능이 개선되며, 다른 방식을 모두 압도하는 단일 방식은 없음을 밝혔습니다.

실패하는 테스트 케이스를 축소([[ZH02](#id70 "Andreas Zeller and Ralf Hildebrandt. Simplifying and isolating failure-inducing input. IEEE Trans. Softw. Eng., 28(2):183–200, February 2002. URL: https://www.cs.purdue.edu/homes/xyzhang/fall07/Papers/delta-debugging.pdf, doi:10.1109/32.988498.")] 또는 `afl-tmin`)하고 정규화([[GHK17](#id71 "Alex Groce, Josie Holmes, and Kevin Kellar. One test to rule them all. In Proceedings of the 26th ACM SIGSOFT International Symposium on Software Testing and Analysis - ISSTA 2017. ACM Press, 2017. URL: https://agroce.github.io/issta17.pdf, doi:10.1145/3092703.3092704.")])하는 것은 디버깅을 돕는 기법으로 잘 알려져 있으며, 좋은 속성 기반 테스트 도구는 모두 이를 지원합니다(흔히 *shrinking*이라고 부릅니다). HypoFuzz는 Hypothesis의 세계 최고 수준 테스트 케이스 축소를 사용해 커버된 분기, [`hypothesis.target()`](../reference/api.md#hypothesis.target "hypothesis.target")의 높은 점수 등 관심 있는 각 특징의 최소 예제를 계산하고, 이를 실패하는 예제를 보고하는 데뿐 아니라 이후 퍼징의 기반으로도 사용합니다.

이 접근 방식을 사용하거나 이를 덜 집약적인 증류와 비교해 평가한 이전 연구는 알지 못합니다. 생성형이면서 구조를 인식하는 퍼징과 결합할 때, 그리고 그때에만 아주 잘 동작하리라 예상합니다. 그래야 입력의 관련 없는 부분을 지나치게 표준화하지 않으면서 커버링 구조를 활용할 수 있기 때문입니다.

### Nezha - 효율적인 차등 테스트

[Nezha](https://github.com/nezha-dt/nezha) [[PetsiosTangStolfo+17](#id91 "T. Petsios, A. Tang, S. Stolfo, A. D. Keromytis, and S. Jana. Nezha: efficient domain-independent differential testing. In 2017 IEEE Symposium on Security and Privacy (SP), 615-632. 2017. URL: https://www.ieee-security.org/TC/SP2017/papers/390.pdf.")]는 여러 대상에 넣은 각 입력의 커버리지를 곱집합으로 취해 효율적인 차등 테스트를 제공합니다.

원래의 AFL 문서는 예를 들어 한 jpeg 라이브러리에서 증류한 코퍼스가 다른 라이브러리의 버그를 자주 유발한다는 점을 관찰했습니다. 경계 사례를 처리하는 분기가, 다른 라이브러리에서 잘못 처리할 수 있는 경계 사례 입력을 골라내기 때문입니다. 독립적인 커버리지 대신 결합 커버리지를 사용하면 앙상블 퍼징과 비슷한 장점이 있습니다.

이는 *한 프로세스 안에서라면* [coverage](https://pypi.org/project/coverage/)의 동적 컨텍스트와 컨텍스트 관리자 또는 데코레이터 API를 사용해 비교적 쉽게 구현할 수 있습니다. Python 버전이나 운영 체제 사이의 차등 커버리지도 지원하고 싶지만, 그러려면 HypoFuzz의 실행 모델을 더 깊이 바꿔야 합니다.

### FuzzFactory의 도메인별 목표

[FuzzFactory](https://github.com/rohanpadhye/FuzzFactory) [[PLS+19b](#id90 "Rohan Padhye, Caroline Lemieux, Koushik Sen, Laurent Simon, and Hayawardh Vijayakumar. FuzzFactory: domain-specific fuzzing with waypoints. Proceedings of the ACM on Programming Languages, 3(OOPSLA):1–29, October 2019. URL: https://dl.acm.org/doi/pdf/10.1145/3360600, doi:10.1145/3360600.")]는 관심 있는 지표가 커버리지만은 아닐 수 있다는 점에 주목하고, 사용자가 지정한 레이블을 지원하도록 AFL의 피드백 메커니즘을 확장합니다.

이는 본질적으로 (위에서 설명한) 목표 지향 속성 기반 테스트를 퍼징 작업 흐름에 도입하는 것이며, (Hypothesis의 구현 외에) 다목적 접근 방식의 선행 연구를 제공합니다. 이 방식이 구성 지표를 독립적으로 최적화하는 것보다 훨씬 효과적인 경우가 많음을 밝혔습니다.

### IJON의 가상 분기

[IJON](https://github.com/RUB-SysSec/ijon) [[AschermannSchumiloAbbasiHolz20](#id102 "C. Aschermann, S. Schumilo, A. Abbasi, and T. Holz. IJON: exploring deep state spaces via fuzzing. In 2020 IEEE Symposium on Security and Privacy (SP), volume, 1597-1612. 2020. URL: https://www.syssec.ruhr-uni-bochum.de/media/emma/veroeffentlichungen/2020/02/27/IJON-Oakland20.pdf.")]은 AFL에 사용자 정의 피드백을 추가합니다. `IJON_SET` 매크로는 전달된 값에 기반한 ‘가상 분기’를 추가하여, 어떤 사용자 정의 동작이든 그것을 보이는 입력이 적어도 하나는 시드 풀에 남게 합니다(HypoFuzz는 이를 [`hypothesis.event()`](../reference/api.md#hypothesis.event "hypothesis.event") 함수로 구현합니다). `IJON_MAX` 매크로는 [`hypothesis.target()`](../reference/api.md#hypothesis.target "hypothesis.target")과 동등하며 위의 FuzzFactory와 비슷합니다.

IJON은 신뢰 플랫폼 모듈(TPM), 복잡한 형식의 파서, 미로, 해시 맵을 퍼징했을 뿐 아니라 *Super Mario Bros*의 레벨 32개 중 29개를 깬 것으로 특히 주목받습니다. 이는 전용 강화 학습 시스템에서 더 흔히 볼 수 있는 업적입니다.

### 다양성

여기서 핵심은 “최적”이지만 버그는 찾지 못하는 상태에 갇히지 않도록 퍼징 도구와 테스트 도구가 *다양한* 입력을 탐색해야 한다는 것입니다. 예를 들어 IJON은 막다른 길을 피하기 위해 *서로 다른 고도마다* x 방향 거리를 최적화했습니다.

Hypothesis는 [`hypothesis.target()`](../reference/api.md#hypothesis.target "hypothesis.target")에 전달된 지표(와 일부 내부 지표)의 [파레토 경계](https://en.wikipedia.org/wiki/Pareto_front)를 추적합니다. 각 분기의 적중 횟수처럼 명확히 “가장 좋은” 방향이 *없고* 차원이 수천 개일 수 있는 관측 가능한 차원에 대해서는 여러 가지 접근 방식이 있습니다.

AFL과 관련 퍼저는 적중 횟수를 “버킷으로 나눈” 다음, 이 벡터의 64k 해시 수준까지 고유성을 추적합니다. 이는 (CPU 캐시 크기가 좌우하는) 성능과 충돌률(라이브러리와 비슷한 대상에서는 일반적으로 10-15%, 더 큰 애플리케이션에서는 최대 75% [[GZQ+18](#id120 "Shuitao Gan, Chao Zhang, Xiaojun Qin, Xuwen Tu, Kang Li, Zhongyu Pei, and Zuoning Chen. Collafl: path sensitive fuzzing. In 2018 IEEE Symposium on Security and Privacy (SP), volume, 679-696. 2018. URL: https://chao.100871.net/papers/oakland18.pdf, doi:10.1109/SP.2018.00040.")]) 사이의 절충입니다.

각 분기를 커버하는 가장 좋은(shortlex 최소) 시드를 유지하는 HypoFuzz의 방식은 SugarSearch [[HZKM22](#id121 "David Herel, Dominika Zogatova, Matej Kripner, and Tomas Mikolov. Emergence of novelty in evolutionary algorithms. In The 2022 Conference on Artificial Life. MIT Press, 2022. URL: https://doi.org/10.1162%2Fisal_a_00501, doi:10.1162/isal_a_00501.")]를 떠올리게 합니다. 이 논문은 [품질-다양성 알고리즘](https://quality-diversity.github.io/)에 대한 훌륭한 개관으로 시작하며, 여기에는 고차원 공간에서 우선순위를 정하는 데 시도해 볼 만한 CVT-MAP-elites [[MC15](#id118 "Jean-Baptiste Mouret and Jeff Clune. Illuminating search spaces by mapping elites. CoRR, 2015. URL: http://arxiv.org/abs/1504.04909, arXiv:1504.04909."), [VCM18](#id119 "Vassilis Vassiliades, Konstantinos Chatzilygeroudis, and Jean-Baptiste Mouret. Using centroidal voronoi tessellations to scale up the multidimensional archive of phenotypic elites algorithm. IEEE Transactions on Evolutionary Computation, 22(4):623-630, 2018. doi:10.1109/TEVC.2017.2735550.")]도 포함됩니다.

BeDivFuzz [[NG22](#id117 "Hoang Lam Nguyen and Lars Grunske. Bedivfuzz: integrating behavioral diversity into generator-based fuzzing. 2022. arXiv:2202.13114.")]는 생태학의 [‘Hill 수’](https://en.wikipedia.org/wiki/Diversity_index)로 동작의 다양성을 측정할 것을 제안합니다. HypoFuzz는 이미 각 시드가 커버하는 가장 드문 분기의 관측 빈도에 반비례하게 시드를 표집하는 방식(을 포함한 혼합 분포)으로 시드를 선택합니다.

## 커버리지

퍼저에서 테스트 케이스 생성의 피드백으로 커버리지 정보를 사용하는 방법을 살펴보기 전에, 소프트웨어 개발 주기에서 코드 커버리지를 사용하는 방법을 다룰 필요가 있습니다.

*How to Misuse Code Coverage* [[Mar97](#id111 "Brian Marick. How to misuse code coverage. 1997. URL: http://www.exampler.com/testing-com/writings/coverage.pdf.")]는 지금도 울림이 있습니다. “도움이 된다고 생각하지 않았다면 커버리지 도구를 네 개나 만들지는 않았을 것이다. 하지만 그것들은 사고를 *대체*하는 것이 아니라 *강화*하는 데 쓰일 때에만 도움이 된다.” 20년이 넘게 지난 뒤, Google Testing Blog의 [코드 커버리지 모범 사례](https://testing.googleblog.com/2020/08/code-coverage-best-practices.html)도 비슷한 조언을 합니다.

*Coverage and its discontents* [[GAG14](#id112 "Alex Groce, Mohammad Amin Alipour, and Rahul Gopinath. Coverage and its discontents. In Proceedings of the 2014 ACM International Symposium on New Ideas, New Paradigms, and Reflections on Programming & Software, Onward! 2014, 255–268. New York, NY, USA, 2014. Association for Computing Machinery. URL: https://agroce.github.io/onwardessays14.pdf, doi:10.1145/2661136.2661157.")]는 테스트 스위트 평가에서 커버리지 지표가 하는 역할을 살펴보며, 커버리지 측정으로 정확히 무엇을 달성해야 하는지, 달성할 수 있는지를 어떻게 알 수 있는지, 연구자와 개발자로서 무엇을 할 수 있는지에 근본적인 불확실성이 있다고 주장합니다.

[Verification, coverage and maximization: the big picture](https://blog.foretellix.com/2016/12/23/verification-coverage-and-maximization-the-big-picture/)는 검증 과정을 최적화하는 데 커버리지를 어떻게 사용하는지, 커버리지를 자동으로 최대화한다는 것이 무슨 뜻인지, 사람들이 이를 어떻게 시도해 왔는지를 설명하려고 합니다. 하드웨어 설계라는 배경에서 나온 글이라, 비슷한 문제를 바라보는 유익하고도 다른 관점을 제시합니다. (위에서 언급한 Dan Luu의 [AFL + QuickCheck = ?](https://danluu.com/testing/)와 비슷합니다)

### 대상을 다시 작성하여 커버리지 오버헤드 줄이기

전속력 퍼징 [[NH18](#id82 "Stefan Nagy and Matthew Hicks. Full-speed fuzzing: reducing fuzzing overhead through coverage-guided tracing. 2018. arXiv:1812.11875.")]은 대상을 다시 작성하여 커버리지 측정의 성능 오버헤드를 줄입니다. 대부분의 실행은 새로운 커버리지를 찾지 못하므로, 이 방법으로 아주 적은 비율의 실행만 계측할 수 있습니다.

속도 향상은 매우 인상적이지만 이 방식은 차등 지표나 커버리지가 아닌 지표를 지원하지 않으며, 다시 작성하는 기법은 Python에서 꽤 어려울 것입니다. 그럼에도 [PLASMA-UMass](https://plasma-umass.org/) 팀은 바로 이 원리에 기반한 오버헤드가 극히 낮은 Python 커버리지 도구 [Slipcover](https://github.com/plasma-umass/slipcover)를 공개했으며, 응용 분야의 하나로 퍼징을 명시하고 있습니다.

PyPy의 트레이싱 JIT를 확장해 커버리지 정보를 보고하게 하는 것도 아마 성과가 있을 것이며, JIT에 유리한 퍼징의 반복 실행 패턴을 고려하면 매우 빠를 것입니다.

### Python에서 더 빠르게 커버리지 측정하기

Python 3.11 이하에서 커버리지 계측은 [`sys.settrace()`](../../python/library/sys.md#sys.settrace "(in Python v3.15)")를 사용하며, 줄이나 분기가 처음 실행된 뒤에도 비활성화할 수 없어 상당한 오버헤드가 있습니다. [coverage](https://pypi.org/project/coverage/)는 일반적으로 계측된 프로그램을 몇 배 느리게 만들며, 보통 2-5배이지만 일부 워크로드에서는 70배까지 알려져 있습니다.

다행히 Python 3.12 이상에서는 ([**PEP 669**](https://peps.python.org/pep-0669/)로 도입된) [`sys.monitoring`](../../python/library/sys.monitoring.md#module-sys.monitoring "(in Python v3.15)")이 훨씬 낮은 오버헤드로 커버리지 계측을 제공합니다. HypoFuzz는 3.12 이상에서 `sys.monitoring`을 사용하고, 이전 Python 버전에서는 `sys.settrace`로 대체합니다.

### 민감한 커버리지 지표

*Be Sensitive and Collaborative: Analyzing Impact of Coverage Metrics in Greybox Fuzzing* [[WDS+19](#id100 "Jinghan Wang, Yue Duan, Wei Song, Heng Yin, and Chengyu Song. Be sensitive and collaborative: analyzing impact of coverage metrics in greybox fuzzing. In 22nd International Symposium on Research in Attacks, Intrusions and Defenses (RAID 2019), 1–15. Chaoyang District, Beijing, September 2019. USENIX Association. URL: https://www.usenix.org/conference/raid2019/presentation/wang.")]는 분기 커버리지부터 n-gram 커버리지(분기의 연쇄로, 표준 분기 커버리지는 2-gram), 전체 경로 커버리지, 그 밖의 여러 가지에 이르는 다양한 커버리지 지표를 비교합니다. 시간, 메모리, 계산 같은 자원의 한계 때문에 다른 모든 지표를 압도하는 지표는 없으며, 이는 대상별로 지표를 조정하는 것이 도움이 될 수 있음을 시사합니다.

### 커버리지 정보 압축하기

Ankou [[ManesKC20](#id103 "Valentin J. M. Manès, Soomin Kim, and Sang Kil Cha. Ankou: guiding grey-box fuzzing towards combinatorial difference. In Proceedings of the International Conference on Software Engineering, 1024–1036. 2020. URL: https://www.jiliac.com/files/ankou-icse2020.pdf.")]는 각 분기가 실행된 *횟수*의 커버리지, 즉 순서에 민감하지 않은 경로 커버리지를 측정합니다. 매우 많은 커버링 입력을 관리하기 위해, 커버링 입력을 모두 유지하는 대신 동적 거리 기반 지표를 사용해 서로 비슷하지 않은 입력만 유지합니다. 이와 달리 AFL은 분기 적중 횟수를 버킷으로 나눕니다.

## 기타

### 시드 공유를 통한 앙상블 퍼징

EnFuzz [[CJM+19](#id81 "Yuanliang Chen, Yu Jiang, Fuchen Ma, Jie Liang, Mingzhe Wang, Chijin Zhou, Xun Jiao, and Zhuo Su. Enfuzz: ensemble fuzzing with seed synchronization among diverse fuzzers. In USENIX Security Symposium. 2019. URL: https://www.usenix.org/system/files/sec19-chen-yuanliang.pdf.")]는 다양한 퍼저를 결합하면 (같은 자원에서) 공동 성능이 개선될 뿐 아니라 성능이 훨씬 더 견고해짐을 보여 줍니다. 특화된 퍼저들이 서로의 작업을 반복적으로 쌓아 나갈 수 있기 때문에 이 방식이 효과가 있다는 주장은 설득력이 있습니다.

Cupid [[GulerGorzG+20](#id106 "Emre Güler, Philipp Görz, Elia Geretto, Andrea Jemmett, Sebastian Österlund, Herbert Bos, Cristiano Giuffrida, and Thorste Holz. Cupid: automatic fuzzer selection for collaborative fuzzing. December 2020. URL: https://www.ei.ruhr-uni-bochum.de/media/emma/veroeffentlichungen/2020/09/26/ACSAC20-Cupid_TiM9H07.pdf, doi:10.1145/3427228.3427266.")]는 *상보성* 지표(각 퍼저가 커버하는 분기 집합의 기댓값의 합집합)를 정의하여 앙상블 퍼징에서 상당한 실질적 진전을 보여 줍니다. 이로써 각 퍼저의 ‘단독’ 실행만으로 앙상블에 넣을 퍼저를 효율적으로 선택할 수 있습니다. Cupid는 시드 스케줄링을 향후 과제로 남겨 두고 대상과 무관한 특성화에 기반하므로, 이 기법은 HypoFuzz의 ‘전술’을 설계하는 데에는 쓰이지만 런타임 적응에는 쓰이지 않습니다.

Hypothesis 테스트를 대상으로 하는 다른 퍼저가 많지 않으므로, 이를 HypoFuzz에 어떻게 활용할지는 덜 분명합니다. 데이터베이스 위치에 충분히 주의한다면 Hypothesis의 [.fuzz_one_input](../how-to/external-fuzzers.md) 훅에 [python-afl](https://pypi.org/project/python-afl/), [pythonfuzz](https://pypi.org/project/pythonfuzz/), [python-hfuzz](https://github.com/thebabush/python-hfuzz)를 사용할 수 있습니다. 이 접근 방식을 평가해 볼 생각이지만, 구조를 고려하지 않는 퍼저를 추가해서 이점이 있으리라고는 기대하지 않습니다.

일반적인 교훈은 스웜 테스트의 교훈, 즉 다양성이 효과적인 퍼징의 핵심이라는 것에 더 가깝다고 생각합니다. 다만 이를 미리 알고 있으므로, 관련 동작의 혼합을 원하는 분포로 실행하도록 단일 퍼저를 만들 수 있고, 나아가 그 분포를 대상마다 적응하게 만들 수도 있습니다.

### 구체 실행과 기호 실행을 혼합한 퍼징

이 문헌 검토에서는 기호 실행을 대체로 다루지 않았습니다. Python 지원이 아주 초기 단계이며 실제 프로그램 규모로 확장되지 않기 때문입니다.

네이티브 코드의 경우, 테스트의 구체 실행과 기호 실행을 결합하는 도구인 *콘콜릭 실행(concolic execution)*은 2005년의 DART [[GKS05](#id107 "Patrice Godefroid, Nils Klarlund, and Koushik Sen. Dart: directed automated random testing. In Proceedings of the 2005 ACM SIGPLAN Conference on Programming Language Design and Implementation, PLDI '05, 213–223. New York, NY, USA, 2005. Association for Computing Machinery. URL: https://patricegodefroid.github.io/public_psfiles/pldi2005.pdf, doi:10.1145/1065010.1065036.")]와 CUTE [[SMA05](#id108 "Koushik Sen, Darko Marinov, and Gul Agha. Cute: a concolic unit testing engine for c. In Proceedings of the 10th European Software Engineering Conference Held Jointly with 13th ACM SIGSOFT International Symposium on Foundations of Software Engineering, ESEC/FSE-13, 263–272. New York, NY, USA, 2005. Association for Computing Machinery. URL: http://mir.cs.illinois.edu/marinov/publications/SenETAL05CUTE.pdf, doi:10.1145/1081706.1081750.")]로 거슬러 올라갑니다. Microsoft의 SAGE [[GLM+08](#id109 "Patrice Godefroid, Michael Y Levin, David A Molnar, and others. Automated whitebox fuzz testing. In NDSS, volume 8, 151–166. 2008. URL: https://patricegodefroid.github.io/public_psfiles/ndss2008.pdf.")]는 Windows 7 개발 중에 파일 퍼징으로 발견된 [전체 버그의 약 3분의 1](https://queue.acm.org/detail.cfm?id=2094081)을 찾아냈으며, 그것도 정적 분석과 다른 퍼저를 실행한 *뒤에* 찾은 것입니다.

기호 실행이나 콘콜릭 방식으로 합성한 입력은 고전적인 변이형 퍼저의 초기 시드 풀이 될 수 있고, 우연히 만족하기 어려운 조건에서 ‘막힌 상태를 벗어나는’ 방법이 될 수 있습니다. Hypothesis는 [hypothesis-crosshair](https://pypi.org/project/hypothesis-crosshair/) [대체 백엔드](../extensions.md#alternative-backends)로 기호 실행을 지원하며, 이를 앙상블 방식으로 HypoFuzz에 통합할 계획입니다.

### 퍼저를 많은 코어로 확장하기

[퍼저의 스케일링 동작은 자주 간과됩니다](https://gamozolabs.github.io/2020/08/11/some_fuzzing_thoughts.html#scaling). 업계의 사용자는 수십, 수백, 심지어 수천 개의 코어에서 캠페인을 실행하므로, 단일 코어에서 실행한 학술 평가는 오해를 부를 수 있습니다. 예를 들어 고전적인 AFL은 금세(5-20코어) `fork()`에서 병목이 생기고, 40개를 넘는 코어를 추가하면 *전체 처리량이 줄어들* 수도 있습니다. 앙상블 퍼징 캠페인에서는 파일 시스템 접근의 IO 병목도 흔합니다.

[[LJC+18](#id110 "Jie Liang, Yu Jiang, Yuanliang Chen, Mingzhe Wang, Chijin Zhou, and Jiaguang Sun. Pafl: extend fuzzing optimizations of single mode to industrial parallel mode. In Proceedings of the 2018 26th ACM Joint Meeting on European Software Engineering Conference and Symposium on the Foundations of Software Engineering, ESEC/FSE 2018, 809–814. New York, NY, USA, 2018. Association for Computing Machinery. URL: http://wingtecher.com/themes/WingTecherResearch/assets/papers/fse18-pafl.pdf, doi:10.1145/3236024.3275525.")]은 이 문제가 더 발전된 퍼저에서 *더 심하다*는 점을 밝혔습니다. 시드는 공유하면서 AFL-Fast의 분기 적중 횟수 같은 것은 공유하지 않으면 각 프로세스가 발견 과정을 중복해서 수행해야 합니다. P-AFL은 시드뿐 아니라 안내 정보도 전역으로 공유하는 메커니즘을 추가하고, 나아가 각 프로세스가 프로그램 분기의 부분집합을 퍼징하는 데 집중하게 합니다. 이는 탐색 과정을 다양화하며, 사실상 하나의 기반 퍼저의 변형들을 앙상블로 묶는 셈입니다.

HypoFuzz에서는 데이터베이스를 통해 인스턴스와 실행 사이에 일시적인 상태를 공유하여 이 문제를 완화할 계획입니다.

### 퍼저 성능 시각화하기

HypoFuzz는 설정 옵션을 많이 제공하지 않지만, 사용자는 테스트 대상 시스템과 테스트 함수, 그리고 가능한 입력을 정의하는 전략을 제공하므로 사실상 퍼저의 공동 개발자입니다. 따라서 퍼저가 무엇을 하고 있는지에 대해 명확하고 자세하면서도 압도적이지 않은 정보를 제공하면, 테스트를 개선하고 궁극적으로 버그를 더 잘 찾는 더 넓은 피드백 순환을 뒷받침할 수 있습니다.

Brandon Falk의 [some fuzzing thoughts](https://gamozolabs.github.io/2020/08/11/some_fuzzing_thoughts.html)는, 특히 잘 알려진 지수적 스케일링 곡선 [[BohmeF20b](#id88 "Marcel Böhme and Brandon Falk. Fuzzing: on the exponential cost of vulnerability discovery. In Proceedings of the ACM European Software Engineering Conference and Symposium on the Foundations of Software Engineering (ESEC/FSE) 2020. Association for Computing Machinery, 2020. URL: https://mboehme.github.io/paper/FSE20.EmpiricalLaw.pdf.")]를 고려하면 퍼저 진행 그래프는 거의 언제나 x축을 로그 척도로 보는 것이 옳다고 지적합니다.

Cornelius Aschermann의 [on measuring and visualising fuzzer performance](https://hexgolems.com/2020/08/on-measuring-and-visualizing-fuzzer-performance/)는 알려진 각 분기를 커버하는 입력 가운데 여러 생성 전략이나 변이 전략에서 나온 비율을 비롯해, 도움이 되는 여러 다른 시각화를 제안합니다.

*Evaluating Fuzz Testing* [[KRC+18](#id101 "George Klees, Andrew Ruef, Benji Cooper, Shiyi Wei, and Michael Hicks. Evaluating fuzz testing. In Proceedings of the 2018 ACM SIGSAC Conference on Computer and Communications Security, CCS '18, 2123–2138. New York, NY, USA, 2018. Association for Computing Machinery. URL: https://www.cs.umd.edu/~mwh/papers/fuzzeval.pdf, doi:10.1145/3243734.3243804.")]은 이전 평가들의 심각한 문제를 조사하고, 이제는 표준이 된 퍼저 평가 지침을 제시합니다. 평가를 발표하려는 경우는 물론, 무작위 잡음 때문에 관계의 부호를 잘못 판단하지 않으면서 어떤 조정이 실제로 도움이 되었는지 판단하려는 경우에도 꼭 읽어야 할 글입니다.

## 참고 문헌

*참조한 논문이 모두 오픈 액세스는 아니지만, 모두 무료로 볼 수 있는 PDF가 있습니다. 즐겨 보세요!*

[AGGC16]
([1](#id33),[2](#id1),[3](#id1))

Mohammad Amin Alipour, Alex Groce, Rahul Gopinath, and Arpit Christi. Generating focused random tests using directed swarm testing. In *Proceedings of the 25th International Symposium on Software Testing and Analysis*, ISSTA 2016, 70–81. New York, NY, USA, 2016. Association for Computing Machinery. URL: <https://rahul.gopinath.org/resources/issta2016/alipour2016focused.pdf>, [doi:10.1145/2931037.2931056](https://doi.org/10.1145/2931037.2931056).

[Bohme18]
([1](#id36),[2](#id1),[3](#id1))

Marcel Böhme. Stads: software testing as species discovery. *ACM Trans. Softw. Eng. Methodol.*, June 2018. URL: <https://mboehme.github.io/paper/TOSEM18.pdf>, [doi:10.1145/3210309](https://doi.org/10.1145/3210309).

[Bohme19]
([1](#id35),[2](#id1),[3](#id1))

Marcel Böhme. Assurance in software testing: a roadmap. In *Proceedings of the 41st International Conference on Software Engineering: New Ideas and Emerging Results*, ICSE-NIER '19, 5–8. IEEE Press, 2019. URL: <https://arxiv.org/abs/1807.10255>, [doi:10.1109/ICSE-NIER.2019.00010](https://doi.org/10.1109/ICSE-NIER.2019.00010).

[BohmeF20a]
([1](#id37),[2](#id1),[3](#id1))

Marcel Böhme and Brandon Falk. Boosting fuzzer efficiency: an information theoretic perspective. In *Proceedings of the ACM European Software Engineering Conference and Symposium on the Foundations of Software Engineering (ESEC/FSE) 2020*. Association for Computing Machinery, 2020. URL: <https://mboehme.github.io/paper/FSE20.Entropy.pdf>.

[BohmeF20b]
([1](#id38),[2](#id60),[3](#id1),[4](#id1),[5](#id1),[6](#id1))

Marcel Böhme and Brandon Falk. Fuzzing: on the exponential cost of vulnerability discovery. In *Proceedings of the ACM European Software Engineering Conference and Symposium on the Foundations of Software Engineering (ESEC/FSE) 2020*. Association for Computing Machinery, 2020. URL: <https://mboehme.github.io/paper/FSE20.EmpiricalLaw.pdf>.

[BohmePNR17]
([1](#id30),[2](#id1),[3](#id1))

Marcel Böhme, Van-Thuan Pham, Manh-Dung Nguyen, and Abhik Roychoudhury. Directed greybox fuzzing. In *Proceedings of the 2017 ACM SIGSAC Conference on Computer and Communications Security*, CCS '17, 2329–2344. New York, NY, USA, 2017. Association for Computing Machinery. URL: <https://mboehme.github.io/paper/CCS17.pdf>, [doi:10.1145/3133956.3134020](https://doi.org/10.1145/3133956.3134020).

[CGZ+13]
([1](#id12),[2](#id2),[3](#id2))

Yang Chen, Alex Groce, Chaoqiang Zhang, Weng-Keen Wong, Xiaoli Fern, Eric Eide, and John Regehr. Taming compiler fuzzers. In *Proceedings of the 34th ACM SIGPLAN Conference on Programming Language Design and Implementation*, PLDI '13, 197–208. New York, NY, USA, 2013. Association for Computing Machinery. URL: <http://www.cs.utah.edu/~regehr/papers/pldi13.pdf>, [doi:10.1145/2491956.2462173](https://doi.org/10.1145/2491956.2462173).

[CJM+19]
([1](#id54),[2](#id1),[3](#id1))

Yuanliang Chen, Yu Jiang, Fuchen Ma, Jie Liang, Mingzhe Wang, Chijin Zhou, Xun Jiao, and Zhuo Su. Enfuzz: ensemble fuzzing with seed synchronization among diverse fuzzers. In *USENIX Security Symposium*. 2019. URL: <https://www.usenix.org/system/files/sec19-chen-yuanliang.pdf>.

[CH00]
([1](#id19),[2](#id2),[3](#id2))

Koen Claessen and John Hughes. Quickcheck: a lightweight tool for random testing of haskell programs. *Proceedings of the Fifth ACM SIGPLAN International Conference on Functional Programming*, 2000. URL: <https://www.cs.tufts.edu/~nr/cs257/archive/john-hughes/quick.pdf>, [doi:10.1145/357766.351266](https://doi.org/10.1145/357766.351266).

[FMEissfeldtH20]
([1](#id6),[2](#id1),[3](#id1))

Andrea Fioraldi, Dominik Maier, Heiko Eißfeldt, and Marc Heuse. Afl++ : combining incremental steps of fuzzing research. In *14th USENIX Workshop on Offensive Technologies (WOOT 20)*. USENIX Association, August 2020. URL: <https://www.usenix.org/system/files/woot20-paper-fioraldi.pdf>.

[GZQ+18]
([1](#id45),[2](#id1),[3](#id1))

Shuitao Gan, Chao Zhang, Xiaojun Qin, Xuwen Tu, Kang Li, Zhongyu Pei, and Zuoning Chen. Collafl: path sensitive fuzzing. In *2018 IEEE Symposium on Security and Privacy (SP)*, volume, 679–696. 2018. URL: <https://chao.100871.net/papers/oakland18.pdf>, [doi:10.1109/SP.2018.00040](https://doi.org/10.1109/SP.2018.00040).

[GKS05]
([1](#id56),[2](#id1),[3](#id1))

Patrice Godefroid, Nils Klarlund, and Koushik Sen. Dart: directed automated random testing. In *Proceedings of the 2005 ACM SIGPLAN Conference on Programming Language Design and Implementation*, PLDI '05, 213–223. New York, NY, USA, 2005. Association for Computing Machinery. URL: <https://patricegodefroid.github.io/public_psfiles/pldi2005.pdf>, [doi:10.1145/1065010.1065036](https://doi.org/10.1145/1065010.1065036).

[GLM+08]
([1](#id58),[2](#id3),[3](#id3))

Patrice Godefroid, Michael Y Levin, David A Molnar, and others. Automated whitebox fuzz testing. In *NDSS*, volume 8, 151–166. 2008. URL: <https://patricegodefroid.github.io/public_psfiles/ndss2008.pdf>.

[GG18]
([1](#id17),[2](#id1),[3](#id1))

Peter Goodman and Alex Groce. DeepState: symbolic unit testing for c and c$\mathplus $$\mathplus $. In *Proceedings 2018 Workshop on Binary Analysis Research*. Internet Society, 2018. URL: <https://www.ndss-symposium.org/wp-content/uploads/2018/07/bar2018_9_Goodman_paper.pdf>, [doi:10.14722/bar.2018.23009](https://doi.org/10.14722/bar.2018.23009).

[GCMB17]
([1](#id18),[2](#id1),[3](#id1))

Gustavo Grieco, Mart\'ın Ceresa, Agust\'ın Mista, and Pablo Buiras. QuickFuzz testing for fun and profit. *Journal of Systems and Software*, 134:340–354, December 2017. URL: <http://www.cse.chalmers.se/~mista/assets/pdf/jss17.pdf>, [doi:10.1016/j.jss.2017.09.018](https://doi.org/10.1016/j.jss.2017.09.018).

[GAG14]
([1](#id50),[2](#id1),[3](#id1))

Alex Groce, Mohammad Amin Alipour, and Rahul Gopinath. Coverage and its discontents. In *Proceedings of the 2014 ACM International Symposium on New Ideas, New Paradigms, and Reflections on Programming & Software*, Onward! 2014, 255–268. New York, NY, USA, 2014. Association for Computing Machinery. URL: <https://agroce.github.io/onwardessays14.pdf>, [doi:10.1145/2661136.2661157](https://doi.org/10.1145/2661136.2661157).

[GHK17]
([1](#id11),[2](#id41),[3](#id1),[4](#id2),[5](#id1),[6](#id2))

Alex Groce, Josie Holmes, and Kevin Kellar. One test to rule them all. In *Proceedings of the 26th ACM SIGSOFT International Symposium on Software Testing and Analysis - ISSTA 2017*. ACM Press, 2017. URL: <https://agroce.github.io/issta17.pdf>, [doi:10.1145/3092703.3092704](https://doi.org/10.1145/3092703.3092704).

[GZE+12]
([1](#id13),[2](#id1),[3](#id1))

Alex Groce, Chaoqiang Zhang, Eric Eide, Yang Chen, and John Regehr. Swarm testing. In *Proceedings of the 2012 International Symposium on Software Testing and Analysis*, ISSTA 2012, 78–88. New York, NY, USA, 2012. Association for Computing Machinery. URL: <https://www.cs.utah.edu/~regehr/papers/swarm12.pdf>, [doi:10.1145/2338965.2336763](https://doi.org/10.1145/2338965.2336763).

[GulerGorzG+20]
([1](#id55),[2](#id1),[3](#id1))

Emre Güler, Philipp Görz, Elia Geretto, Andrea Jemmett, Sebastian Österlund, Herbert Bos, Cristiano Giuffrida, and Thorste Holz. Cupid: automatic fuzzer selection for collaborative fuzzing. December 2020. URL: <https://www.ei.ruhr-uni-bochum.de/media/emma/veroeffentlichungen/2020/09/26/ACSAC20-Cupid_TiM9H07.pdf>, [doi:10.1145/3427228.3427266](https://doi.org/10.1145/3427228.3427266).

[HZKM22]
([1](#id46),[2](#id1),[3](#id1))

David Herel, Dominika Zogatova, Matej Kripner, and Tomas Mikolov. Emergence of novelty in evolutionary algorithms. In *The 2022 Conference on Artificial Life*. MIT Press, 2022. URL: <https://doi.org/10.1162%2Fisal_a_00501>, [doi:10.1162/isal_a_00501](https://doi.org/10.1162/isal_a_00501).

[HGH+19]
([1](#id39),[2](#id1),[3](#id1))

Adrian Herrera, Hendra Gunadi, Liam Hayes, Shane Magrath, Felix Friedlander, Maggi Sebastian, Michael Norrish, and Antony L. Hosking. Corpus distillation for effective fuzzing: a comparative evaluation. 2019. [arXiv:1905.13055](https://arxiv.org/abs/1905.13055).

[KRC+18]
([1](#id61),[2](#id1),[3](#id1))

George Klees, Andrew Ruef, Benji Cooper, Shiyi Wei, and Michael Hicks. Evaluating fuzz testing. In *Proceedings of the 2018 ACM SIGSAC Conference on Computer and Communications Security*, CCS '18, 2123–2138. New York, NY, USA, 2018. Association for Computing Machinery. URL: <https://www.cs.umd.edu/~mwh/papers/fuzzeval.pdf>, [doi:10.1145/3243734.3243804](https://doi.org/10.1145/3243734.3243804).

[LoscherS17]
([1](#id9),[2](#id1),[3](#id1))

Andreas Löscher and Konstantinos Sagonas. Targeted property-based testing. In *Proceedings of the 26th ACM SIGSOFT International Symposium on Software Testing and Analysis*, ISSTA 2017, 46–56. New York, NY, USA, 2017. Association for Computing Machinery. URL: <https://proper-testing.github.io/papers/issta2017.pdf>, [doi:10.1145/3092703.3092711](https://doi.org/10.1145/3092703.3092711).

[LHP19]
([1](#id20),[2](#id1),[3](#id1))

Leonidas Lampropoulos, Michael Hicks, and Benjamin C. Pierce. Coverage guided, property based testing. *Proceedings of the ACM on Programming Languages*, 3(OOPSLA):1–29, 2019. URL: <https://lemonidas.github.io/pdf/FuzzChick.pdf>, [doi:10.1145/3360607](https://doi.org/10.1145/3360607).

[LS18]
([1](#id28),[2](#id2),[3](#id2))

Caroline Lemieux and Koushik Sen. Fairfuzz: a targeted mutation strategy for increasing greybox fuzz testing coverage. In *Proceedings of the 33rd ACM/IEEE International Conference on Automated Software Engineering*, ASE 2018, 475–485. New York, NY, USA, 2018. Association for Computing Machinery. URL: <https://www.carolemieux.com/fairfuzz-ase18.pdf>, [doi:10.1145/3238147.3238176](https://doi.org/10.1145/3238147.3238176).

[LJC+18]
([1](#id59),[2](#id1),[3](#id1))

Jie Liang, Yu Jiang, Yuanliang Chen, Mingzhe Wang, Chijin Zhou, and Jiaguang Sun. Pafl: extend fuzzing optimizations of single mode to industrial parallel mode. In *Proceedings of the 2018 26th ACM Joint Meeting on European Software Engineering Conference and Symposium on the Foundations of Software Engineering*, ESEC/FSE 2018, 809–814. New York, NY, USA, 2018. Association for Computing Machinery. URL: <http://wingtecher.com/themes/WingTecherResearch/assets/papers/fse18-pafl.pdf>, [doi:10.1145/3236024.3275525](https://doi.org/10.1145/3236024.3275525).

[LJZ+19]
([1](#id23),[2](#id1),[3](#id1))

Chenyang Lyu, Shouling Ji, Chao Zhang, Yuwei Li, Wei-Han Lee, Yu Song, and Raheem Beyah. MOPT: optimized mutation scheduling for fuzzers. In *28th USENIX Security Symposium (USENIX Security 19)*, 1949–1966. Santa Clara, CA, August 2019. USENIX Association. URL: <https://www.usenix.org/system/files/sec19-lyu.pdf>.

[MHDC19]
([1](#id7),[2](#id1),[3](#id1))

David MacIver, Zac Hatfield-Dodds, and Many Contributors. Hypothesis: a new approach to property-based testing. *Journal of Open Source Software*, 4(43):1891, 2019. URL: <https://doi.org/10.21105/joss.01891>, [doi:10.21105/joss.01891](https://doi.org/10.21105/joss.01891).

[MD20]
([1](#id8),[2](#id1),[3](#id1))

David R. MacIver and Alastair F. Donaldson. Test-Case Reduction via Test-Case Generation: Insights from the Hypothesis Reducer (Tool Insights Paper). In Robert Hirschfeld and Tobias Pape, editors, *34th European Conference on Object-Oriented Programming (ECOOP 2020)*, volume 166 of Leibniz International Proceedings in Informatics (LIPIcs), 13:1–13:27. Dagstuhl, Germany, 2020. Schloss Dagstuhl–Leibniz-Zentrum für Informatik. URL: <https://drops.dagstuhl.de/opus/volltexte/2020/13170>, [doi:10.4230/LIPIcs.ECOOP.2020.13](https://doi.org/10.4230/LIPIcs.ECOOP.2020.13).

[ManesKC20]
([1](#id53),[2](#id1),[3](#id1))

Valentin J. M. Manès, Soomin Kim, and Sang Kil Cha. Ankou: guiding grey-box fuzzing towards combinatorial difference. In *Proceedings of the International Conference on Software Engineering*, 1024–1036. 2020. URL: <https://www.jiliac.com/files/ankou-icse2020.pdf>.

[Mar97]
([1](#id49),[2](#id1),[3](#id1))

Brian Marick. How to misuse code coverage. 1997. URL: <http://www.exampler.com/testing-com/writings/coverage.pdf>.

[MKL+98]
([1](#id4),[2](#id2),[3](#id2))

Barton Miller, David Koski, Cjin Lee, Vivekananda Maganty, Ravi Murthy, Ajitkumar Natarajan, and Jeff Steidl. Fuzz revisited: a re-examination of the reliability of unix utilities and services. 1998. URL: <http://www.paradyn.org/papers/fuzz-revisited.pdf>.

[MFS90]
([1](#id3),[2](#id1),[3](#id1))

Barton P. Miller, Louis Fredriksen, and Bryan So. An empirical study of the reliability of unix utilities. *Commun. ACM*, 33(12):32–44, December 1990. URL: <http://www.paradyn.org/papers/fuzz.pdf>, [doi:10.1145/96267.96279](https://doi.org/10.1145/96267.96279).

[MZH20]
([1](#id5),[2](#id3),[3](#id3))

Barton P. Miller, Mengxiao Zhang, and Elisa R. Heymann. The relevance of classic fuzz testing: have we solved this one? 2020. [arXiv:2008.06537](https://arxiv.org/abs/2008.06537).

[MC15]
([1](#id47),[2](#id2),[3](#id2))

Jean-Baptiste Mouret and Jeff Clune. Illuminating search spaces by mapping elites. *CoRR*, 2015. URL: <http://arxiv.org/abs/1504.04909>, [arXiv:1504.04909](https://arxiv.org/abs/1504.04909).

[NH18]
([1](#id51),[2](#id1),[3](#id1))

Stefan Nagy and Matthew Hicks. Full-speed fuzzing: reducing fuzzing overhead through coverage-guided tracing. 2018. [arXiv:1812.11875](https://arxiv.org/abs/1812.11875).

[NG22]
([1](#id48),[2](#id1),[3](#id1))

Hoang Lam Nguyen and Lars Grunske. Bedivfuzz: integrating behavioral diversity into generator-based fuzzing. 2022. [arXiv:2202.13114](https://arxiv.org/abs/2202.13114).

[PLS19]
([1](#id14),[2](#id1),[3](#id1))

Rohan Padhye, Caroline Lemieux, and Koushik Sen. JQF: coverage-guided property-based testing in java. In *Proceedings of the 28th ACM SIGSOFT International Symposium on Software Testing and Analysis - ISSTA 2019*. ACM Press, 2019. URL: <https://cs.berkeley.edu/~rohanpadhye/files/zest-issta19.pdf>, [doi:10.1145/3293882.3339002](https://doi.org/10.1145/3293882.3339002).

[PLS+19a]
([1](#id15),[2](#id2),[3](#id2))

Rohan Padhye, Caroline Lemieux, Koushik Sen, Mike Papadakis, and Yves Le Traon. Semantic fuzzing with zest. In *Proceedings of the 28th ACM SIGSOFT International Symposium on Software Testing and Analysis - ISSTA 2019*. ACM Press, 2019. URL: <https://people.eecs.berkeley.edu/~rohanpadhye/files/zest-issta19.pdf>, [doi:10.1145/3293882.3330576](https://doi.org/10.1145/3293882.3330576).

[PLS+19b]
([1](#id43),[2](#id1),[3](#id1))

Rohan Padhye, Caroline Lemieux, Koushik Sen, Laurent Simon, and Hayawardh Vijayakumar. FuzzFactory: domain-specific fuzzing with waypoints. *Proceedings of the ACM on Programming Languages*, 3(OOPSLA):1–29, October 2019. URL: <https://dl.acm.org/doi/pdf/10.1145/3360600>, [doi:10.1145/3360600](https://doi.org/10.1145/3360600).

[PHrictcuDenes+15]
([1](#id21),[2](#id2),[3](#id2))

Zoe Paraskevopoulou, Cătălin Hriţcu, Maxime Dénès, Leonidas Lampropoulos, and Benjamin C. Pierce. Foundational property-based testing. In *Interactive Theorem Proving*, pages 325–343. Springer International Publishing, 2015. URL: <https://prosecco.gforge.inria.fr/personal/hritcu/publications/foundational-pbt.pdf>, [doi:10.1007/978-3-319-22102-1_22](https://doi.org/10.1007/978-3-319-22102-1_22).

[RLPS20]
([1](#id16),[2](#id1),[3](#id1))

Sameer Reddy, Caroline Lemieux, Rohan Padhye, and Koushik Sen. Quickly generating diverse valid test inputs with reinforcement learning. In *Proceedings of the 42st International Conference on Software Engineering*. IEEE Press, 2020. URL: <https://www.carolemieux.com/rlcheck_preprint.pdf>.

[RZD+21]
([1](#id34),[2](#id1),[3](#id1))

Nicola Ruaro, Kyle Zeng, Lukas Dresel, Mario Polino, Tiffany Bao, Andrea Continella, Stefano Zanero, Christopher Kruegel, and Giovanni Vigna. *SyML: Guiding Symbolic Execution Toward Vulnerable States Through Pattern Learning*, pages 456–468. Association for Computing Machinery, New York, NY, USA, 2021. URL: <https://conand.me/publications/ruaro-syml-2021.pdf>.

[SMA05]
([1](#id57),[2](#id2),[3](#id2))

Koushik Sen, Darko Marinov, and Gul Agha. Cute: a concolic unit testing engine for c. In *Proceedings of the 10th European Software Engineering Conference Held Jointly with 13th ACM SIGSOFT International Symposium on Foundations of Software Engineering*, ESEC/FSE-13, 263–272. New York, NY, USA, 2005. Association for Computing Machinery. URL: <http://mir.cs.illinois.edu/marinov/publications/SenETAL05CUTE.pdf>, [doi:10.1145/1081706.1081750](https://doi.org/10.1145/1081706.1081750).

[SPH+20]
([1](#id26),[2](#id1),[3](#id1))

Ezekiel Soremekun, Esteban Pavese, Nikolas Havrikov, Lars Grunske, and Andreas Zeller. Inputs from hell: learning input distributions for grammar-based test generation. *IEEE Transactions on Software Engineering*, PP:1–1, 08 2020. URL: <https://publications.cispa.saarland/3167/7/inputs-from-hell.pdf>, [doi:10.1109/TSE.2020.3013716](https://doi.org/10.1109/TSE.2020.3013716).

[VCM18]
([1](#id47),[2](#id2),[3](#id2))

Vassilis Vassiliades, Konstantinos Chatzilygeroudis, and Jean-Baptiste Mouret. Using centroidal voronoi tessellations to scale up the multidimensional archive of phenotypic elites algorithm. *IEEE Transactions on Evolutionary Computation*, 22(4):623–630, 2018. [doi:10.1109/TEVC.2017.2735550](https://doi.org/10.1109/TEVC.2017.2735550).

[WDS+19]
([1](#id52),[2](#id1),[3](#id1))

Jinghan Wang, Yue Duan, Wei Song, Heng Yin, and Chengyu Song. Be sensitive and collaborative: analyzing impact of coverage metrics in greybox fuzzing. In *22nd International Symposium on Research in Attacks, Intrusions and Defenses (RAID 2019)*, 1–15. Chaoyang District, Beijing, September 2019. USENIX Association. URL: <https://www.usenix.org/conference/raid2019/presentation/wang>.

[WZL+20]
([1](#id32),[2](#id3),[3](#id3))

Pengfei Wang, Xu Zhou, Kai Lu, Yingying Liu, and Tai Yue. Sok: the progress, challenges, and perspectives of directed greybox fuzzing. 2020. [arXiv:2005.11907](https://arxiv.org/abs/2005.11907).

[WLR20]
([1](#id25),[2](#id31),[3](#id1),[4](#id2),[5](#id1),[6](#id2))

Zi Wang, Ben Liblit, and Thomas Reps. Tofu: target-oriented fuzzer. 2020. [arXiv:2004.14375](https://arxiv.org/abs/2004.14375).

[WJX+22]
([1](#id24),[2](#id1),[3](#id1))

Mingyuan Wu, Ling Jiang, Jiahong Xiang, Yanwei Huang, Heming Cui, Lingming Zhang, and Yuqun Zhang. One fuzzing strategy to rule them all. In *2022 IEEE/ACM 44th International Conference on Software Engineering (ICSE)*, volume, 1634–1645. 2022. URL: <http://zhangyuqun.com/publications/icse2022b.pdf>, [doi:10.1145/3510003.3510174](https://doi.org/10.1145/3510003.3510174).

[YCER11]
([1](#id1),[2](#id1),[3](#id1))

Xuejun Yang, Yang Chen, Eric Eide, and John Regehr. Finding and understanding bugs in c compilers. In *Proceedings of the 32nd ACM SIGPLAN Conference on Programming Language Design and Implementation*, PLDI '11, 283–294. New York, NY, USA, 2011. Association for Computing Machinery. URL: <https://www.cs.utah.edu/~regehr/papers/pldi11-preprint.pdf>, [doi:10.1145/1993498.1993532](https://doi.org/10.1145/1993498.1993532).

[ZGBohme+19]
([1](#id2),[2](#id1),[3](#id1))

Andreas Zeller, Rahul Gopinath, Marcel Böhme, Gordon Fraser, and Christian Holler. The fuzzing book. In *The Fuzzing Book*. Saarland University, 2019. URL: <https://www.fuzzingbook.org/> (visited on 2019-09-09 16:42:54+02:00).

[ZH02]
([1](#id40),[2](#id1),[3](#id1))

Andreas Zeller and Ralf Hildebrandt. Simplifying and isolating failure-inducing input. *IEEE Trans. Softw. Eng.*, 28(2):183–200, February 2002. URL: <https://www.cs.purdue.edu/homes/xyzhang/fall07/Papers/delta-debugging.pdf>, [doi:10.1109/32.988498](https://doi.org/10.1109/32.988498).

[ZSZC21]
([1](#id29),[2](#id1),[3](#id1))

Yiru Zhao, Ruiheng Shi, Lei Zhao, and Yueqiang Cheng. Alphafuzz: evolutionary mutation-based fuzzing as monte carlo tree search. *CoRR*, 2021. URL: <https://arxiv.org/abs/2101.00612>, [arXiv:2101.00612](https://arxiv.org/abs/2101.00612).

[AschermannSchumiloAbbasiHolz20]
([1](#id44),[2](#id1),[3](#id1))

C. Aschermann, S. Schumilo, A. Abbasi, and T. Holz. IJON: exploring deep state spaces via fuzzing. In *2020 IEEE Symposium on Security and Privacy (SP)*, volume, 1597–1612. 2020. URL: <https://www.syssec.ruhr-uni-bochum.de/media/emma/veroeffentlichungen/2020/02/27/IJON-Oakland20.pdf>.

[BohmePhamRoychoudhury19]
([1](#id27),[2](#id1),[3](#id1))

M. Böhme, V. Pham, and A. Roychoudhury. Coverage-based greybox fuzzing as markov chain. *IEEE Transactions on Software Engineering*, 45(5):489–506, 2019. URL: <https://mboehme.github.io/paper/TSE18.pdf>, [doi:10.1109/TSE.2017.2785841](https://doi.org/10.1109/TSE.2017.2785841).

[LoscherSagonas18]
([1](#id10),[2](#id2),[3](#id2))

A. Löscher and K. Sagonas. Automating targeted property-based testing. In *2018 IEEE 11th International Conference on Software Testing, Verification and Validation (ICST)*, volume, 70–80. 2018. URL: <https://proper-testing.github.io/papers/icst2018.pdf>, [doi:10.1109/ICST.2018.00017](https://doi.org/10.1109/ICST.2018.00017).

[PetsiosTangStolfo+17]
([1](#id42),[2](#id1),[3](#id1))

T. Petsios, A. Tang, S. Stolfo, A. D. Keromytis, and S. Jana. Nezha: efficient domain-independent differential testing. In *2017 IEEE Symposium on Security and Privacy (SP)*, 615–632. 2017. URL: <https://www.ieee-security.org/TC/SP2017/papers/390.pdf>.

[PhamBohmeSantosa+19]
([1](#id22),[2](#id1),[3](#id1))

V. Pham, M. Böhme, A. E. Santosa, A. R. Caciulescu, and A. Roychoudhury. Smart greybox fuzzing. *IEEE Transactions on Software Engineering*, 2019. URL: <https://thuanpv.github.io/publications/TSE19_aflsmart.pdf>, [doi:10.1109/TSE.2019.2941681](https://doi.org/10.1109/TSE.2019.2941681).
