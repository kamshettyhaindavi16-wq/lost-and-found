// ai-engine.js — Modular 7-Agent AI Workflow & Weighted Matching Engine (Demonstration Mode)

const MATCH_WEIGHTS = {
  image: 35,
  description: 25,
  category: 15,
  location: 15,
  datetime: 10
};

const AIEngine = {
  logAgent(db, agentName, action) {
    db.agent_logs.unshift({
      id: uid('ag'),
      agentName,
      action,
      timestamp: new Date().toISOString()
    });
  },

  extractKeywords(text) {
    const stopWords = new Set(['the', 'and', 'with', 'near', 'from', 'that', 'this', 'inside', 'about', 'around', 'lost', 'found', 'item']);
    return Array.from(new Set(
      (text || '')
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, ' ')
        .split(/\s+/)
        .filter(w => w.length > 2 && !stopWords.has(w))
    ));
  },

  // Agent 1: Lost Item Agent
  runLostItemAgent(db, lostItem) {
    const tags = this.extractKeywords(`${lostItem.itemName} ${lostItem.description} ${lostItem.category}`);
    lostItem.aiTags = tags;
    lostItem.status = 'AI Analysis in Progress';
    this.logAgent(db, 'Lost Item Agent', `Extracted ${tags.length} attributes from "${lostItem.itemName}"`);
    return lostItem;
  },

  // Agent 2: Found Item Agent
  runFoundItemAgent(db, foundItem) {
    const tags = this.extractKeywords(`${foundItem.visualDescription} ${foundItem.category}`);
    foundItem.aiTags = tags;
    foundItem.status = 'AI Analysis in Progress';
    this.logAgent(db, 'Found Item Agent', `Analyzed found ${foundItem.category} at ${foundItem.foundLocation} (private details masked)`);
    return foundItem;
  },

  // Agent 3: Image Intelligence Agent
  runImageIntelligenceAgent(db, item, type) {
    const baseText = type === 'lost' ? `${item.itemName} ${item.description}` : item.visualDescription;
    const colors = ['black', 'white', 'silver', 'grey', 'brown', 'blue', 'red', 'teal', 'green', 'gold'];
    const detectedColor = colors.find(c => baseText.toLowerCase().includes(c)) || 'neutral';
    item.aiDescription = `Simulated Vision AI: Detected ${detectedColor} ${item.category.toLowerCase()} object.`;
    if (!item.aiTags.includes(detectedColor)) item.aiTags.push(detectedColor);
    this.logAgent(db, 'Image Intelligence Agent', `Analyzed ${type} image — detected color "${detectedColor}" & category "${item.category}"`);
  },

  // Agent 4: Weighted Matching Agent (Image 35%, Description 25%, Category 15%, Location 15%, Date/Time 10%)
  calculateMatchScore(lost, found, weights = MATCH_WEIGHTS) {
    let score = 0;
    const reasons = [];

    // 1. Image similarity (35%)
    const lostColors = new Set((lost.aiTags || []).filter(t => ['black','white','silver','grey','brown','blue','red','teal','green','gold'].includes(t)));
    const foundColors = new Set((found.aiTags || []).filter(t => ['black','white','silver','grey','brown','blue','red','teal','green','gold'].includes(t)));
    const colorOverlap = [...lostColors].filter(c => foundColors.has(c));
    if (colorOverlap.length > 0) {
      score += weights.image;
      reasons.push(`Similar visual characteristics & color (${colorOverlap.join(', ')})`);
    } else if (lost.category === found.category) {
      score += Math.round(weights.image * 0.5);
    }

    // 2. Description similarity (25%)
    const lostTags = new Set(lost.aiTags || []);
    const foundTags = new Set(found.aiTags || []);
    const overlap = [...lostTags].filter(t => foundTags.has(t));
    if (overlap.length > 0) {
      const descScore = Math.min(weights.description, Math.round((overlap.length / Math.max(2, lostTags.size)) * weights.description * 1.5));
      score += descScore;
      reasons.push(`Matching attributes: ${overlap.slice(0, 4).join(', ')}`);
    }

    // 3. Item category (15%)
    if (lost.category === found.category) {
      score += weights.category;
      reasons.push(`Same category: ${lost.category}`);
    }

    // 4. Location proximity (15%)
    if (lost.lostLocation === found.foundLocation) {
      score += weights.location;
      reasons.push(`Reported at the same campus location: ${lost.lostLocation}`);
    } else {
      score += Math.round(weights.location * 0.3);
    }

    // 5. Date & time similarity (10%)
    const d1 = new Date(lost.lostDate);
    const d2 = new Date(found.foundDate);
    const diffDays = Math.abs((d2 - d1) / (1000 * 60 * 60 * 24));
    if (diffDays <= 1) {
      score += weights.datetime;
      reasons.push('Reported within a similar time period (24h)');
    } else if (diffDays <= 4) {
      score += Math.round(weights.datetime * 0.5);
    }

    return { score: Math.min(99, Math.max(5, Math.round(score))), reasons };
  },

  runMatchingAgent(db) {
    const newMatches = [];
    for (const lost of db.lost_items) {
      if (lost.status === 'Successfully Recovered') continue;
      for (const found of db.found_items) {
        if (found.status === 'Successfully Recovered') continue;

        const alreadyMatched = db.ai_matches.some(m => m.lostItemId === lost.id && m.foundItemId === found.id);
        if (alreadyMatched) continue;

        const { score, reasons } = this.calculateMatchScore(lost, found);
        if (score >= 55) {
          const level = score >= 85 ? 'High' : score >= 60 ? 'Medium' : 'Low';
          const match = {
            id: uid('m'),
            lostItemId: lost.id,
            foundItemId: found.id,
            confidenceScore: score,
            confidenceLevel: level,
            matchReasons: reasons,
            status: 'Potential Match Found',
            createdAt: new Date().toISOString()
          };
          db.ai_matches.unshift(match);
          lost.status = 'Potential Match Found';
          found.status = 'Potential Match Found';
          newMatches.push(match);

          this.logAgent(db, 'Matching Agent', `Matched "${lost.itemName}" with Found #${found.id} — ${score}% (${level})`);
          this.runVerificationAgentGenerate(db, match, lost, found);
          this.runNotificationAgent(db, lost.userId, `Potential AI Match Found (${score}%)`, `We found a ${level.toLowerCase()}-confidence match for "${lost.itemName}" near ${found.foundLocation}. Please verify ownership.`, 'match');
        }
      }
    }
    return newMatches;
  },

  // Agent 5: Verification Agent
  runVerificationAgentGenerate(db, match, lost, found) {
    const privateText = `${lost.distinguishingFeatures} ${found.additionalObservations || ''}`;
    const keywords = this.extractKeywords(privateText).slice(0, 5);
    db.verification_questions.push({
      id: uid('vq'),
      matchId: match.id,
      questionText: `Describe any unique mark, sticker, serial detail, or hidden content inside/on your ${lost.category.toLowerCase()}?`,
      expectedKeywords: keywords.length ? keywords : ['unique', 'mark']
    });
    this.logAgent(db, 'Verification Agent', `Generated private ownership question for Match #${match.id}`);
  },

  evaluateVerification(db, matchId, userId, answers) {
    const questions = db.verification_questions.filter(q => q.matchId === matchId);
    const match = db.ai_matches.find(m => m.id === matchId);
    const lost = db.lost_items.find(l => l.id === match.lostItemId);
    const found = db.found_items.find(f => f.id === match.foundItemId);

    let hits = 0;
    let totalKeywords = 0;
    const combinedAnswer = Object.values(answers).join(' ').toLowerCase();

    questions.forEach(q => {
      totalKeywords += Math.max(1, q.expectedKeywords.length);
      q.expectedKeywords.forEach(kw => {
        if (combinedAnswer.includes(kw)) hits++;
      });
    });

    const ratio = totalKeywords > 0 ? hits / totalKeywords : 0;
    const score = Math.min(100, Math.round(ratio * 100) + (combinedAnswer.length > 10 ? 25 : 0));
    const passed = score >= 50;

    const response = {
      id: uid('vr'),
      matchId,
      userId,
      answers,
      verificationScore: score,
      passed,
      createdAt: new Date().toISOString()
    };
    db.verification_responses.push(response);

    if (passed) {
      match.status = 'Verification Successful';
      lost.status = 'Awaiting Collection';
      found.status = 'Awaiting Collection';
      this.logAgent(db, 'Verification Agent', `Ownership verified for Match #${matchId} (Score: ${score}%)`);
      this.runNotificationAgent(db, userId, 'Ownership Verified!', `Your ownership of "${lost.itemName}" is verified (${score}%). Visit Campus Security at Student Union Desk to collect it.`, 'success');
      this.logAgent(db, 'Recovery Agent', `Updated status to "Awaiting Collection" for "${lost.itemName}"`);
    } else {
      match.status = 'Under Admin Review';
      lost.status = 'Under Admin Review';
      this.logAgent(db, 'Verification Agent', `Uncertain verification for Match #${matchId} (Score: ${score}%) — escalated to Admin Review`);
      this.runNotificationAgent(db, userId, 'Verification Under Admin Review', `Your verification answers for "${lost.itemName}" need manual review by an administrator.`, 'warning');
    }

    return response;
  },

  // Agent 6: Notification Agent
  runNotificationAgent(db, userId, title, message, type) {
    db.notifications.unshift({
      id: uid('n'),
      userId,
      title,
      message,
      type,
      isRead: false,
      createdAt: new Date().toISOString()
    });
    this.logAgent(db, 'Notification Agent', `Sent "${title}" notification to user ${userId}`);
  },

  // Agent 7: Recovery Agent
  confirmHandover(db, matchId, staffId, notes) {
    const match = db.ai_matches.find(m => m.id === matchId);
    if (!match) return;
    const lost = db.lost_items.find(l => l.id === match.lostItemId);
    const found = db.found_items.find(f => f.id === match.foundItemId);

    match.status = 'Successfully Recovered';
    if (lost) lost.status = 'Successfully Recovered';
    if (found) found.status = 'Successfully Recovered';

    db.recovery_records.push({
      id: uid('rec'),
      matchId,
      staffId,
      handoverLocation: 'Campus Security Desk — Student Union',
      handoverNotes: notes || 'Physical ID checked and item handed over.',
      recoveredAt: new Date().toISOString()
    });

    this.logAgent(db, 'Recovery Agent', `Confirmed physical handover for Match #${matchId}. Item marked Successfully Recovered.`);
    if (lost) {
      this.runNotificationAgent(db, lost.userId, 'Item Successfully Recovered!', `"${lost.itemName}" has been handed over and marked as Successfully Recovered.`, 'success');
    }
  },

  // Duplicate Report Detection
  detectDuplicateReport(db, type, candidate) {
    const list = type === 'lost' ? db.lost_items : db.found_items;
    const candKeywords = new Set(this.extractKeywords(`${candidate.itemName || ''} ${candidate.description || candidate.visualDescription || ''}`));
    return list.filter(existing => {
      if (existing.category !== candidate.category) return false;
      const exKeywords = new Set(existing.aiTags || this.extractKeywords(existing.description || existing.visualDescription || ''));
      const overlap = [...candKeywords].filter(k => exKeywords.has(k));
      return overlap.length >= 2;
    });
  },

  // Lost Item Priority System
  calculatePriority(item) {
    const highUrgencyCats = new Set(['ID Cards', 'Wallets', 'Keys', 'Electronics']);
    const daysElapsed = Math.max(0, Math.floor((Date.now() - new Date(item.createdAt || item.lostDate).getTime()) / (1000 * 60 * 60 * 24)));
    let score = highUrgencyCats.has(item.category) ? 70 : 40;
    score += Math.min(25, daysElapsed * 5);
    return { score, level: score >= 80 ? 'High' : score >= 55 ? 'Medium' : 'Normal' };
  },

  // Smart Recovery Recommendations
  getRecoveryRecommendation(status) {
    const recs = {
      'Report Submitted': 'AI agents are indexing your report.',
      'AI Analysis in Progress': 'Image & text attributes are being matched against found items.',
      'Potential Match Found': 'Start ownership verification to claim this item.',
      'Ownership Verification Pending': 'Complete the verification questions.',
      'Verification Successful': 'Contact Campus Security at Student Union Desk.',
      'Awaiting Collection': 'Bring your Student/Photo ID to Student Union Desk to collect.',
      'Under Admin Review': 'An administrator is reviewing your verification answers.',
      'Successfully Recovered': 'Item recovered. No further action needed.'
    };
    return recs[status] || 'Check My Reports for updates.';
  },

  // Standout Feature: AI Detective Chatbot parser
  parseChatbotReport(text) {
    const lower = text.toLowerCase();
    let category = 'Other';
    if (/headphone|airpod|laptop|phone|charger|watch|tablet/.test(lower)) category = 'Electronics';
    else if (/wallet|purse|cash|card/.test(lower)) category = 'Wallets';
    else if (/key|keychain|carabiner/.test(lower)) category = 'Keys';
    else if (/bottle|umbrella|glasses|ring/.test(lower)) category = 'Accessories';
    else if (/bag|backpack|tote/.test(lower)) category = 'Bags';
    else if (/book|notebook|textbook/.test(lower)) category = 'Books';
    else if (/id|badge|license/.test(lower)) category = 'ID Cards';

    const loc = CAMPUS_LOCATIONS.find(l => lower.includes(l.name.toLowerCase().split(' ')[0]))?.name || 'Main Library';
    const today = new Date().toISOString().split('T')[0];

    return {
      itemName: text.replace(/i lost (my )?/i, '').split(/ near | at | yesterday| today/i)[0].trim().slice(0, 50) || 'Reported Item',
      category,
      description: text,
      lostLocation: loc,
      lostDate: today,
      lostTime: '12:00',
      distinguishingFeatures: 'Reported via AI Detective Chatbot'
    };
  }
};
