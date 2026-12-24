<!-- 원문: https://networkx.org/documentation/stable/index.html | NetworkX 3.7 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 복잡한 네트워크를 위한 소프트웨어

**릴리스:**
  3.7

**날짜:**
  Dec 2026

NetworkX는 복잡한 네트워크의 구조, 동역학, 기능을 만들고 조작하고 연구하기 위한 Python 패키지입니다. 다음을 제공합니다.

- 사회, 생물, 인프라 네트워크의 구조와 동역학을 연구하기 위한 도구
- 많은 응용에 적합한 표준 프로그래밍 인터페이스와 그래프 구현
- 협업적이고 여러 분야에 걸친 프로젝트를 위한 신속한 개발 환경
- 서드 파티 백엔드를 통한 알고리즘 가속과 추가 기능 지원
- C, C++, FORTRAN으로 작성된 기존 수치 알고리즘과 코드에 대한 인터페이스
- 크고 비표준적인 데이터세트를 손쉽게 다루는 능력

NetworkX를 사용하면 표준 및 비표준 데이터 형식의 네트워크를 불러오고 저장하고, 여러 유형의 무작위 네트워크와 고전적 네트워크를 생성하고, 네트워크 구조를 분석하고, 네트워크 모델을 만들고, 새로운 네트워크 알고리즘을 설계하고, 네트워크를 그리는 등 많은 일을 할 수 있습니다.

## 인용하기

NetworkX를 인용하려면 다음 출판물을 사용하세요.

Aric A. Hagberg, Daniel A. Schult and Pieter J. Swart,
[“Exploring network structure, dynamics, and function using NetworkX”](http://conference.scipy.org.s3-website-us-east-1.amazonaws.com/proceedings/scipy2008/paper_2/),
in
[Proceedings of the 7th Python in Science Conference (SciPy2008)](http://conference.scipy.org.s3-website-us-east-1.amazonaws.com/proceedings/scipy2008/index.html),
Gäel Varoquaux, Travis Vaught, and Jarrod Millman (Eds),
(Pasadena, CA USA), pp. 11–15, Aug 2008

[PDF](http://conference.scipy.org.s3-website-us-east-1.amazonaws.com/proceedings/scipy2008/paper_2/full_text.pdf)
[BibTeX](http://conference.scipy.org.s3-website-us-east-1.amazonaws.com/proceedings/scipy2008/paper_2/reference.bib)

## 대상 독자

NetworkX의 대상 독자는 수학자, 물리학자, 생물학자, 컴퓨터 과학자, 사회 과학자입니다. 복잡한 네트워크의 과학에 대한 좋은 개관은 Albert와 Barabási [[BA02]](#ba02), Newman [[Newman03]](#newman03), Dorogovtsev와 Mendes [[DM03]](#dm03)에 있습니다. 그래프 이론의 결과와 용어는 고전적인 교재 [[Bollobas01]](#bollobas01), [[Diestel97]](#diestel97), [[West01]](#west01)도 참고하세요. 기본적인 그래프 알고리즘에 대해서는 Sedgewick의 교재(예: [[Sedgewick01]](#sedgewick01), [[Sedgewick02]](#sedgewick02))와 Brandes와 Erlebach의 개관 [[BE05]](#be05)를 권장합니다.

## Python

Python은 네트워크를 간단하고 유연하게 표현하고 네트워크 알고리즘을 명확하고 간결하게 표현할 수 있는 강력한 프로그래밍 언어입니다. Python에는 활발하게 성장하는 패키지 생태계가 있으며, NetworkX는 이를 사용해 수치 선형 대수와 그리기 같은 더 많은 기능을 제공합니다. NetworkX를 최대한 활용하려면 Python으로 기본적인 프로그램을 작성하는 방법을 알아야 합니다. 많은 Python 안내서 가운데 [Python 문서](https://docs.python.org/3/)와 Alex Martelli의 교재 [[Martelli03]](#martelli03)를 권장합니다.

## 라이선스

NetworkX는 BSD 3조항 라이선스로 배포됩니다.

```python
Copyright (c) 2004-2026, NetworkX Developers
Aric Hagberg <hagberg@lanl.gov>
Dan Schult <dschult@colgate.edu>
Pieter Swart <swart@lanl.gov>
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are
met:

  * Redistributions of source code must retain the above copyright
    notice, this list of conditions and the following disclaimer.

  * Redistributions in binary form must reproduce the above
    copyright notice, this list of conditions and the following
    disclaimer in the documentation and/or other materials provided
    with the distribution.

  * Neither the name of the NetworkX Developers nor the names of its
    contributors may be used to endorse or promote products derived
    from this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS
"AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT
LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR
A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT
OWNER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT
LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY
THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

## 참고 문헌

[[BA02](#id1)]

R. Albert and A.-L. Barabási, “Statistical mechanics of complex
networks”, Reviews of Modern Physics, 74, pp. 47-97, 2002.
<https://arxiv.org/abs/cond-mat/0106096>

[[Bollobas01](#id4)]

B. Bollobás, “Random Graphs”, Second Edition,
Cambridge University Press, 2001.

[[BE05](#id9)]

U. Brandes and T. Erlebach, “Network Analysis:
Methodological Foundations”, Lecture Notes in Computer Science,
Volume 3418, Springer-Verlag, 2005.

[[Diestel97](#id5)]

R. Diestel, “Graph Theory”, Springer-Verlag, 1997.
<http://diestel-graph-theory.com/index.html>

[[DM03](#id3)]

S.N. Dorogovtsev and J.F.F. Mendes, “Evolution of Networks”,
Oxford University Press, 2003.

[[Martelli03](#id10)]

A. Martelli, “Python in a Nutshell”, O’Reilly Media
Inc, 2003.

[[Newman03](#id2)]

M.E.J. Newman, “The Structure and Function of Complex
Networks”, SIAM Review, 45, pp. 167-256, 2003.
<http://epubs.siam.org/doi/abs/10.1137/S003614450342480>

[[Sedgewick02](#id8)]

R. Sedgewick, “Algorithms in C: Parts 1-4:
Fundamentals, Data Structure, Sorting, Searching”, Addison Wesley
Professional, 3rd ed., 2002.

[[Sedgewick01](#id7)]

R. Sedgewick, “Algorithms in C, Part 5: Graph Algorithms”,
Addison Wesley Professional, 3rd ed., 2001.

[[West01](#id6)]

D. B. West, “Introduction to Graph Theory”, Prentice Hall,
2nd ed., 2001.
