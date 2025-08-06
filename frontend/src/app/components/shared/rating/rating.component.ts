import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Rating } from '../../../models';

@Component({
  selector: 'app-rating',
  templateUrl: './rating.component.html',
  styleUrls: ['./rating.component.scss']
})
export class RatingComponent implements OnInit {
  @Input() currentRating: Rating | null = null;
  @Output() ratingSubmit = new EventEmitter<{ rating: number; comment: string }>();

  ratingForm!: FormGroup;
  selectedRating = 0;
  hoverRating = 0;

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.ratingForm = this.fb.group({
      rating: [this.currentRating?.rating || 0, [Validators.required, Validators.min(1), Validators.max(5)]],
      comment: [this.currentRating?.comment || '', [Validators.maxLength(500)]]
    });

    this.selectedRating = this.currentRating?.rating || 0;
  }

  setRating(rating: number): void {
    this.selectedRating = rating;
    this.ratingForm.patchValue({ rating });
  }

  setHoverRating(rating: number): void {
    this.hoverRating = rating;
  }

  clearHoverRating(): void {
    this.hoverRating = 0;
  }

  onSubmit(): void {
    if (this.ratingForm.valid) {
      this.ratingSubmit.emit(this.ratingForm.value);
    }
  }

  getStarIcon(index: number): string {
    const rating = this.hoverRating || this.selectedRating;
    return index <= rating ? 'star' : 'star_border';
  }
}