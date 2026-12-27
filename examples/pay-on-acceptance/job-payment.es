{
  // Pay on acceptance: the agent is paid when two of three reviewers accept the result.
  // If they do not accept it by the deadline, the client takes the money back.
  //
  // R4  SigmaProp           client, gets the refund
  // R5  SigmaProp           agent, gets the payment
  // R6  Coll[GroupElement]  public keys of the reviewers
  // R7  Int                 last block in which the result can be accepted
  // R8  Coll[Byte]          hash of the job description
  val client    = SELF.R4[SigmaProp].get
  val agent     = SELF.R5[SigmaProp].get
  val reviewers = SELF.R6[Coll[GroupElement]].get
  val inTime    = HEIGHT <= SELF.R7[Int].get
  val maxFee    = 1100000L  // 0.0011 ERG for the miners

  // The reviewers can only approve this payment. They cannot send the money anywhere else.
  val payment   = OUTPUTS(0)
  val paysAgent =
    payment.propositionBytes == agent.propBytes &&
    payment.value >= SELF.value - maxFee &&
    payment.tokens == SELF.tokens &&
    payment.R4[Coll[Byte]].get.size == 32 &&  // hash of the accepted result
    INPUTS(0).id == SELF.id                   // one job per transaction

  val accepted = atLeast(2, reviewers.map({ (key: GroupElement) => proveDlog(key) }))

  (sigmaProp(inTime && paysAgent) && accepted) || (sigmaProp(!inTime) && client)
}
